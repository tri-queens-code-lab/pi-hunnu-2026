import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const repo = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const outputParent = process.argv[2] ? resolve(process.argv[2]) : tmpdir();
await mkdir(outputParent, { recursive: true });
const root = await mkdtemp(join(outputParent, "pi-markdown-"));
const cli = join(repo, "packages/coding-agent/dist/cli.js");
const extension = join(repo, "packages/coding-agent/examples/extensions/session-markdown.ts");
await mkdir(root, { recursive: true });
const env = { ...process.env, PI_CODING_AGENT_DIR: join(root, "agent"), PI_OFFLINE: "1", PI_TELEMETRY: "0" };
const stamp = "2026-12-03T04:00:00.000Z";
const message = (id, parentId, body) => ({ type: "message", id, parentId, timestamp: stamp, message: body });
const assistant = (content) => ({
	role: "assistant",
	content,
	api: "openai-completions",
	provider: "fixture",
	model: "fixture",
	usage: {
		input: 0,
		output: 0,
		cacheRead: 0,
		cacheWrite: 0,
		totalTokens: 0,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
	},
	stopReason: "stop",
	timestamp: Date.parse(stamp),
});
const entries = [
	{ type: "session", version: 3, id: "group9-markdown-demo", timestamp: stamp, cwd: "." },
	message("u1", null, {
		role: "user",
		content: "交接给组员：请保留中文、空行和启动命令。",
		timestamp: Date.parse(stamp),
	}),
	message(
		"a1",
		"u1",
		assistant([
			{ type: "text", text: "启动说明：\n\n```powershell\nnode .\\packages\\coding-agent\\dist\\cli.js\n```" },
		]),
	),
	message("sibling", "a1", { role: "user", content: "OTHER_BRANCH_SHOULD_NOT_APPEAR", timestamp: Date.parse(stamp) }),
	message("u2", "a1", {
		role: "user",
		content: [
			{ type: "text", text: "请继续说明下一步。" },
			{ type: "image", mimeType: "image/png", data: "IMAGE_MARKER" },
		],
		timestamp: Date.parse(stamp),
	}),
	message(
		"call",
		"u2",
		assistant([
			{ type: "thinking", thinking: "THINKING_MARKER" },
			{ type: "toolCall", id: "call1", name: "read", arguments: { path: "TOOL_ARGUMENT_MARKER" } },
		]),
	),
	message("result", "call", {
		role: "toolResult",
		toolCallId: "call1",
		toolName: "read",
		content: [{ type: "text", text: "TOOL_RESULT_MARKER" }],
		isError: false,
		timestamp: Date.parse(stamp),
	}),
	message("a2", "result", assistant([{ type: "text", text: "下一步：由另一名组员复核导出结果，再提交评审。" }])),
];
const fixture = join(root, "normal.jsonl");
const empty = join(root, "empty.jsonl");
await writeFile(fixture, entries.map((x) => JSON.stringify(x)).join("\n") + "\n");
await writeFile(empty, JSON.stringify({ ...entries[0], id: "group9-empty" }) + "\n");
const checks = [];
const running = new Set();
function passed(name, detail) {
	checks.push({ name, result: "PASS", detail });
	console.log(`PASS ${name}: ${detail}`);
}

async function rpc(label, sessionFile, loadExtension) {
	const cwd = join(root, label);
	await mkdir(cwd, { recursive: true });
	const args = [
		cli,
		"--mode",
		"rpc",
		"--offline",
		"--no-extensions",
		"--no-mcp",
		"--no-skills",
		"--no-prompt-templates",
		"--no-context-files",
		"--no-tools",
		"--session",
		sessionFile,
	];
	if (loadExtension) args.push("-e", typeof loadExtension === "string" ? loadExtension : extension);
	const child = spawn(process.execPath, args, { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
	running.add(child);
	child.once("close", () => running.delete(child));
	let stderr = "";
	child.stderr.on("data", (x) => (stderr += x));
	const events = [];
	const pending = new Map();
	let counter = 0;
	const lines = createInterface({ input: child.stdout });
	lines.on("line", (line) => {
		try {
			const e = JSON.parse(line);
			events.push(e);
			if (e.type === "response" && pending.has(e.id)) {
				pending.get(e.id)(e);
				pending.delete(e.id);
			}
		} catch {
			events.push({ raw: line });
		}
	});
	const closed = new Promise((resolve) => child.once("close", (code) => resolve(code)));
	async function send(command) {
		const id = `${label}-${++counter}`;
		return await new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				pending.delete(id);
				reject(new Error(`RPC timeout ${JSON.stringify(command)}\n${stderr}`));
			}, 30000);
			pending.set(id, (e) => {
				clearTimeout(timer);
				resolve(e);
			});
			child.stdin.write(JSON.stringify({ id, ...command }) + "\n");
		});
	}
	async function close() {
		child.stdin.end();
		const code = await closed;
		await writeFile(
			join(cwd, "rpc.json"),
			JSON.stringify(
				{
					args: args.map((x) =>
						x === cli
							? "packages/coding-agent/dist/cli.js"
							: x === extension
								? "packages/coding-agent/examples/extensions/session-markdown.ts"
								: x === sessionFile
									? "sample.jsonl"
									: x,
					),
					events,
					stderr,
					exitCode: code,
				},
				(_key, value) =>
					typeof value === "string" ? value.replaceAll(root, "<run>").replaceAll(repo, "<repo>") : value,
				2,
			),
		);
		assert.equal(code, 0, stderr);
	}
	return { cwd, events, send, close };
}

try {
	const base = await rpc("baseline", fixture, false);
	const commands = await base.send({ type: "get_commands" });
	assert.equal(commands.success, true);
	assert.equal(
		commands.data.commands.some((x) => x.name === "export-md"),
		false,
	);
	passed("B01 原版命令核对", "原版 get_commands 中没有 export-md");
	const baselinePath = join(base.cwd, "baseline.md");
	const exported = await base.send({ type: "export_html", outputPath: baselinePath });
	assert.equal(exported.success, true, JSON.stringify(exported));
	const html = await readFile(baselinePath, "utf8");
	assert.match(html, /<!DOCTYPE html>/i);
	passed("B02 原版等价能力实测", "export_html 输出路径即使为 .md，内容仍为 HTML");
	await base.close();

	const existingHandoff = await rpc(
		"existing-handoff",
		fixture,
		join(repo, "packages/coding-agent/examples/extensions/handoff.ts"),
	);
	const handoffCommands = await existingHandoff.send({ type: "get_commands" });
	assert.ok(handoffCommands.data.commands.some((x) => x.name === "handoff"));
	await existingHandoff.send({ type: "prompt", message: "/handoff 为组员导出 Markdown 交接记录" });
	assert.ok(
		existingHandoff.events.some((x) => x.method === "notify" && x.message === "handoff requires interactive mode"),
	);
	passed(
		"B03 原有 handoff 试用",
		"实际加载原版 handoff，RPC 调用返回 requires interactive mode；源码流程为 TUI 模型生成新会话提示",
	);
	await existingHandoff.close();

	const app = await rpc("modified", fixture, true);
	const listed = await app.send({ type: "get_commands" });
	assert.equal(listed.success, true);
	assert.equal(
		listed.data.commands.some((x) => x.name === "export-md"),
		true,
	);
	passed("N01 真实 CLI 加载", "课程版 CLI 的扩展加载器注册 export-md");
	const before = await app.send({ type: "get_messages" });
	const run = await app.send({ type: "prompt", message: "/export-md 交接记录.md" });
	assert.equal(run.success, true);
	assert.ok(
		app.events.some(
			(x) => x.method === "notify" && x.notifyType === "info" && x.message.startsWith("已导出 Markdown"),
		),
	);
	const output = await readFile(join(app.cwd, "交接记录.md"), "utf8");
	assert.match(output, /^# Pi 会话交接记录/);
	assert.match(output, /## 1\. 用户/);
	assert.match(output, /## 4\. 助手/);
	assert.match(output, /```powershell\nnode \.\\packages\\coding-agent\\dist\\cli.js\n```/);
	assert.ok(
		output.indexOf("交接给组员") < output.indexOf("启动说明") &&
			output.indexOf("启动说明") < output.indexOf("请继续说明") &&
			output.indexOf("请继续说明") < output.indexOf("下一步："),
	);
	passed("N02 正常导出", "4 条用户/助手文本，中文、顺序、空行和代码块保持");
	for (const marker of [
		"OTHER_BRANCH_SHOULD_NOT_APPEAR",
		"THINKING_MARKER",
		"IMAGE_MARKER",
		"TOOL_ARGUMENT_MARKER",
		"TOOL_RESULT_MARKER",
	])
		assert.ok(!output.includes(marker), marker);
	passed("N03 范围隔离", "未导出其他分支、思考、图片、工具参数和工具结果");
	const hash = createHash("sha256").update(output).digest("hex");
	await app.send({ type: "prompt", message: "/export-md 交接记录.md" });
	assert.equal(
		createHash("sha256")
			.update(await readFile(join(app.cwd, "交接记录.md")))
			.digest("hex"),
		hash,
	);
	assert.ok(app.events.some((x) => x.method === "notify" && x.message.includes("未覆盖")));
	passed("E01 文件已存在", "重复导出提示未覆盖，文件 SHA-256 不变");
	for (const name of ["../越界.md", "bad.txt", "CON.md"]) {
		await app.send({ type: "prompt", message: `/export-md ${name}` });
		assert.ok(
			app.events.at(-2)?.message?.includes(".md 文件名") ||
				app.events.slice(-3).some((x) => x.method === "notify" && x.message.includes(".md 文件名")),
		);
	}
	passed("E02 非法目标", "拒绝父目录路径、非 .md 后缀和 Windows 保留文件名");
	await app.send({ type: "prompt", message: '/export-md "含 空格.md"' });
	assert.equal(await readFile(join(app.cwd, "含 空格.md"), "utf8"), output);
	passed("E03 空格文件名", "带引号的中文空格文件名可正常导出");
	await app.send({ type: "prompt", message: "/export-md" });
	assert.equal(await readFile(join(app.cwd, "pi-session-group9-markdown-demo.md"), "utf8"), output);
	passed("E04 默认文件名", "不填参数时使用会话 ID 生成 .md 文件名");
	const after = await app.send({ type: "get_messages" });
	assert.deepEqual(after.data, before.data);
	assert.equal(app.events.filter((x) => x.type === "agent_start" || x.type === "tool_execution_start").length, 0);
	passed("R01 会话与模型回归", "导出前后消息相同，未启动模型或工具调用");
	const regression = await app.send({ type: "export_html", outputPath: join(app.cwd, "regression.html") });
	assert.equal(regression.success, true);
	assert.match(await readFile(join(app.cwd, "regression.html"), "utf8"), /<!DOCTYPE html>/i);
	passed("R02 原有 HTML 导出", "加载新扩展后，内置 export_html 仍成功生成 HTML");
	await app.close();

	const fresh = await rpc("empty", empty, true);
	await fresh.send({ type: "prompt", message: "/export-md empty.md" });
	await assert.rejects(readFile(join(fresh.cwd, "empty.md")), { code: "ENOENT" });
	assert.ok(fresh.events.some((x) => x.method === "notify" && x.message.includes("没有可导出")));
	passed("E05 空会话", "显示没有可导出文本，未创建文件");
	await fresh.close();
	await writeFile(
		join(root, "summary.json"),
		JSON.stringify(
			{
				date: "2026-12-03",
				baseline: "c3cc91632d0a1950fb122605b190233f2aa0006e",
				method: "Controlled synthetic session through the real course CLI RPC, no model request",
				checks,
			},
			null,
			2,
		),
	);
	console.log(`${checks.length} checks passed. Evidence: ${root}`);
} catch (error) {
	for (const child of running) child.kill();
	console.error(error);
	process.exitCode = 1;
}
