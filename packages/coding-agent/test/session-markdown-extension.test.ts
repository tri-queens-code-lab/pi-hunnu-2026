import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AssistantMessage, UserMessage } from "@earendil-works/pi-ai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sessionMarkdown from "../examples/extensions/session-markdown.ts";
import type { ExtensionAPI, ExtensionCommandContext } from "../src/core/extensions/types.ts";
import { SessionManager } from "../src/core/session-manager.ts";

function user(content: UserMessage["content"]): UserMessage {
	return { role: "user", content, timestamp: 1 };
}

function assistant(content: AssistantMessage["content"]): AssistantMessage {
	return {
		role: "assistant",
		content,
		api: "openai-completions",
		provider: "openai",
		model: "test-fixture",
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason: "stop",
		timestamp: 2,
	};
}

// Task #4 exercises the command boundary with a real session tree and filesystem.
describe("/export-md", () => {
	let tempDir: string;
	let cwd: string;
	let session: SessionManager;

	beforeEach(async () => {
		tempDir = await mkdtemp(join(tmpdir(), "pi-export-md-test-"));
		cwd = join(tempDir, "workspace");
		await mkdir(cwd);
		session = SessionManager.inMemory(cwd, { id: "test-session" });
	});

	afterEach(async () => {
		await rm(tempDir, { recursive: true, force: true });
	});

	function command(directory = cwd) {
		const registerCommand = vi.fn<ExtensionAPI["registerCommand"]>();
		// The extension only needs the registration method at setup.
		sessionMarkdown({ registerCommand } as unknown as ExtensionAPI);
		expect(registerCommand).toHaveBeenCalledTimes(1);
		const [name, { handler }] = registerCommand.mock.calls[0];
		expect(name).toBe("export-md");

		const notify = vi.fn<ExtensionCommandContext["ui"]["notify"]>();
		const waitForIdle = vi.fn(async () => {});
		// There is no model, interactive UI, or extension runner in this fixture.
		const context = {
			cwd: directory,
			sessionManager: session,
			waitForIdle,
			ui: { notify },
		} as unknown as ExtensionCommandContext;
		return { run: (args: string) => handler(args, context), notify, waitForIdle };
	}

	it("writes Chinese turns, blank lines, and a code fence in their original order", async () => {
		session.appendMessage(user("准备发布前要做什么？"));
		session.appendMessage(
			assistant([
				{ type: "text", text: "先构建。" },
				{ type: "text", text: "```sh\nnpm run build\n```" },
			]),
		);
		session.appendMessage(user([{ type: "text", text: "构建通过了。\n\n接下来呢？" }]));
		session.appendMessage(assistant([{ type: "text", text: "运行定向测试。" }]));
		const original = structuredClone(session.getEntries());
		const { run, notify, waitForIdle } = command();

		await run('"发布 交接.MD"');

		const output = await readFile(join(cwd, "发布 交接.MD"), "utf8");
		expect(output.slice(output.indexOf("## "))).toBe(
			"## 1. 用户\n\n准备发布前要做什么？\n\n" +
				"## 2. 助手\n\n先构建。\n\n```sh\nnpm run build\n```\n\n" +
				"## 3. 用户\n\n构建通过了。\n\n接下来呢？\n\n" +
				"## 4. 助手\n\n运行定向测试。\n",
		);
		expect(session.getEntries()).toEqual(original);
		expect(waitForIdle).toHaveBeenCalledTimes(1);
		expect(notify).toHaveBeenCalledWith(expect.stringContaining("发布 交接.MD"), "info");
	});

	it("does not create a file for whitespace or image-only messages", async () => {
		session.appendMessage(user("  \n\t"));
		session.appendMessage(user([{ type: "image", data: "aW1hZ2U=", mimeType: "image/png" }]));
		session.appendMessage(assistant([{ type: "text", text: "" }]));
		const { run, notify } = command();

		await run("empty.md");

		expect(await readdir(cwd)).toEqual([]);
		expect(notify).toHaveBeenCalledWith(expect.stringContaining("没有可导出的"), "warning");
	});

	it("retains visible text and omits images, thinking, tool calls, and tool results", async () => {
		session.appendMessage(
			user([
				{ type: "image", data: "cHJpdmF0ZQ==", mimeType: "image/png" },
				{ type: "text", text: "检查发布清单" },
			]),
		);
		session.appendMessage(
			assistant([
				{ type: "thinking", thinking: "hidden-reasoning" },
				{ type: "toolCall", id: "fixture-call", name: "read", arguments: { path: "hidden-tool-path" } },
			]),
		);
		session.appendMessage({
			role: "toolResult",
			toolCallId: "fixture-call",
			toolName: "read",
			content: [{ type: "text", text: "hidden-tool-result" }],
			isError: false,
			timestamp: 3,
		});
		session.appendMessage(assistant([{ type: "text", text: "清单已检查。" }]));

		await command().run("visible.md");

		const output = await readFile(join(cwd, "visible.md"), "utf8");
		expect(output.slice(output.indexOf("## "))).toBe("## 1. 用户\n\n检查发布清单\n\n## 2. 助手\n\n清单已检查。\n");
	});

	it("exports the selected branch and uses the session ID for the default filename", async () => {
		const forkPoint = session.appendMessage(user("共享提问"));
		const alternate = session.appendMessage(assistant([{ type: "text", text: "旧分支结论" }]));
		session.branch(forkPoint);
		const current = session.appendMessage(assistant([{ type: "text", text: "选中分支结论" }]));
		const { run } = command();

		await run("");

		const output = await readFile(join(cwd, "pi-session-test-session.md"), "utf8");
		expect(output.slice(output.indexOf("## "))).toBe("## 1. 用户\n\n共享提问\n\n## 2. 助手\n\n选中分支结论\n");
		expect(session.getLeafId()).toBe(current);
		expect(session.getEntries().map(({ id }) => id)).toContain(alternate);
	});

	it("does not overwrite an existing Markdown file", async () => {
		session.appendMessage(user("新的交接记录"));
		const target = join(cwd, "handoff.md");
		await writeFile(target, "保留原文\n", "utf8");
		const { run, notify } = command();

		await run("handoff.md");

		expect(await readFile(target, "utf8")).toBe("保留原文\n");
		expect(notify).toHaveBeenCalledWith(expect.stringContaining("未覆盖"), "warning");
	});

	it.each(["../escape.md", "..\\escape.md", "child/report.md", "CON.md", "notes.txt", "notes.md.txt"])(
		"rejects invalid target %s without creating a file",
		async (filename) => {
			session.appendMessage(user("有效正文"));
			const { run, notify } = command();

			await run(filename);

			expect(notify).toHaveBeenCalledWith(expect.stringContaining(".md 文件名"), "error");
			expect(await readdir(cwd)).toEqual([]);
			expect(await readdir(tempDir)).toEqual(["workspace"]);
		},
	);

	it("reports a filesystem write failure when the working directory is missing", async () => {
		session.appendMessage(user("有效正文"));
		const { run, notify } = command(join(cwd, "missing"));

		await run("report.md");

		expect(notify).toHaveBeenCalledTimes(1);
		expect(notify).toHaveBeenCalledWith(expect.stringContaining("导出失败"), "error");
		expect(await readdir(cwd)).toEqual([]);
	});
});
