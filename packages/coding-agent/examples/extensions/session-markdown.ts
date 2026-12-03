/** Export the current session branch as a local, text-only Markdown transcript. */

import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ExtensionAPI, SessionEntry } from "@earendil-works/pi-coding-agent";

/** Render retained user/assistant text without tool payloads, thinking, or images. */
export function renderSessionMarkdown(entries: SessionEntry[]): string | undefined {
	const sections: string[] = [];
	for (const entry of entries) {
		if (entry.type !== "message") continue;
		const message = entry.message;
		if (message.role !== "user" && message.role !== "assistant") continue;
		const text =
			typeof message.content === "string"
				? message.content
				: message.content
						.filter((block) => block.type === "text")
						.map((block) => block.text)
						.join("\n\n");
		if (!text.trim()) continue;
		const label = message.role === "user" ? "用户" : "助手";
		sections.push(`## ${sections.length + 1}. ${label}\n\n${text}`);
	}
	if (sections.length === 0) return undefined;
	return `${[
		"# Pi 会话交接记录",
		"范围：当前分支中保存在本地的用户与助手文本，按原始顺序导出。",
		"工具参数与结果、思考内容、图片及其他会话分支不在导出范围内；这不是可恢复的会话备份。分享前请自行检查对话文本中的私人信息。",
		...sections,
	].join("\n\n")}\n`;
}

/** Register /export-md; writes one new .md file in the current working directory. */
export default function sessionMarkdown(pi: ExtensionAPI): void {
	pi.registerCommand("export-md", {
		description: "导出当前分支的用户与助手文本为 Markdown：/export-md [文件名.md]",
		handler: async (args, ctx) => {
			let filename = args.trim();
			if (
				(filename.startsWith('"') && filename.endsWith('"')) ||
				(filename.startsWith("'") && filename.endsWith("'"))
			) {
				filename = filename.slice(1, -1);
			}
			if (!filename) filename = `pi-session-${ctx.sessionManager.getSessionId()}.md`;
			// The command argument is untrusted. Keep this small exporter inside cwd on every OS.
			if (
				filename.length > 100 ||
				!filename.toLowerCase().endsWith(".md") ||
				filename.toLowerCase() === ".md" ||
				/[<>:"/\\|?*\u0000-\u001f]/.test(filename) ||
				/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(filename) ||
				filename.endsWith(" ")
			) {
				ctx.ui.notify("请填写当前目录内的 .md 文件名（不含路径，最长 100 字符）。", "error");
				return;
			}
			await ctx.waitForIdle();
			const markdown = renderSessionMarkdown(ctx.sessionManager.getBranch());
			if (!markdown) {
				ctx.ui.notify("当前分支没有可导出的用户或助手文本；未创建文件。", "warning");
				return;
			}
			try {
				// Exclusive creation also rejects existing symlinks and simultaneous duplicate exports.
				await writeFile(join(ctx.cwd, filename), markdown, { encoding: "utf8", flag: "wx" });
				ctx.ui.notify(`已导出 Markdown：${filename}。分享前请检查文本中的私人信息。`, "info");
			} catch (error) {
				if (error instanceof Error && "code" in error && error.code === "EEXIST") {
					ctx.ui.notify(`文件已存在：${filename}；未覆盖，请换一个文件名。`, "warning");
				} else {
					ctx.ui.notify(`导出失败：${error instanceof Error ? error.message : String(error)}`, "error");
				}
			}
		},
	});
}
