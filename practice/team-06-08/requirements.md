# 第9组 Pi 会话 Markdown 导出需求分析

第9组在课程版 Pi 中增加 `/export-md [文件名.md]`，将当前分支的多轮用户与助手文本导出为可编辑、可在 GitHub 中直接阅读和比较的 Markdown。功能通过扩展接口实现，面向组员之间交接操作记录的场景。

## 课程基线与使用场景

- 小组仓库：<https://github.com/tri-queens-code-lab/pi-hunnu-2026>
- 课程源码分支：`main`
- 课程版基线提交：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- Pi 版本：`1.5.2`
- 实现分支：`feature/session-markdown-suke`
- 分析与开发自测日期：2026年12月3日

组员完成一段多轮问答后，需要把启动命令、说明及后续操作交给另一位成员。交接记录应能直接放进作业仓库，与代码一起版本管理。手工逐条复制容易漏掉问题、打乱顺序；完整会话备份又包含许多不适合放进交接说明的工具数据。

这里导出的是本地保存的对话文本，不是模型重新总结的结论，也不保证其内容正确或已脱敏。分享者仍须检查用户和助手文本中的私人信息。

## 原版现状与等价能力核对

使用课程源码构建的 `packages/coding-agent/dist/cli.js`。开发自测使用一份公开的人工构造会话，含中文、代码块、多轮对话、工具消息和一条其他分支消息；这些是可重复的测试输入，不是真实模型生成记录。原版和小组版使用同一份输入，未请求远端模型。

| 用户想完成什么 | 原版如何操作及实测结果 | 仍需额外完成的工作 |
| --- | --- | --- |
| 获得可放进 README 的多轮交接记录 | 通过原版 RPC 的 `export_html` 导出到 `baseline.md`，文件仍以 `<!DOCTYPE html>` 开始 | 需要手动提取对话并转换为 Markdown，改后缀不改变格式 |
| 一次带走用户问题和多条助手回复 | 核对内置 `/copy`：功能是复制最后一条助手消息 | 需要反复选择和复制，人工保持角色与顺序 |
| 把已有会话交给下一位组员 | 实际加载原版 `/handoff` 并通过 RPC 调用，返回 `handoff requires interactive mode`；核对源码，TUI 流程为模型生成交接提示并创建新会话，不提供本需求的导出命令 | 需要交互界面及模型服务，也无法获得按原文顺序保存的本地 Markdown 记录 |
| 继续或迁移 Pi 会话 | 原版 `/export` 可输出 HTML 或 JSONL，JSONL 用于会话保存与导入 | 原始会话数据与直接阅读、编辑的交接记录用途不同 |

可核查的源码：

- [原版命令表](https://github.com/tri-queens-code-lab/pi-hunnu-2026/blob/c3cc91632d0a1950fb122605b190233f2aa0006e/packages/coding-agent/src/core/slash-commands.ts)
- [原版导出分支](https://github.com/tri-queens-code-lab/pi-hunnu-2026/blob/c3cc91632d0a1950fb122605b190233f2aa0006e/packages/coding-agent/src/modes/interactive/interactive-mode.ts)
- [原版 handoff 示例](https://github.com/tri-queens-code-lab/pi-hunnu-2026/blob/c3cc91632d0a1950fb122605b190233f2aa0006e/packages/coding-agent/examples/extensions/handoff.ts)
- [实际开发自测及输出](developer-verification.md)

## 功能范围

用户在当前会话输入 `/export-md 交接记录.md`。命令等待当前模型操作结束后，读取会话管理器的当前分支，按顺序输出编号、用户或助手角色及原文。UTF-8 文件保留中文、空行和代码围栏；不把导出命令作为新问题发给模型，不改变当前会话。

本次交付规则：

1. 只包含当前分支中保存在本地的用户、助手消息里的文本块。其他分支、工具参数、工具结果、思考块、图片、系统与扩展消息不导出。
2. 不生成摘要，不推断待办，不调用模型。压缩后的模型上下文与本地保留的消息不是同一概念；导出范围按本地分支记录确定。
3. 只能在当前工作目录创建一个新的 `.md` 文件。支持中文、空格、成对引号；不填文件名时使用 `pi-session-会话ID.md`。
4. 空分支或没有可导出文本时提示原因且不创建文件。目标已存在时不覆盖；路径、非 `.md` 后缀、Windows 保留名等无效参数被拒绝。
5. 不导出原始会话路径或系统提示。对话文本中若本来含个人信息，仍会保留；本功能不是自动脱敏器，也不能用作可恢复的会话备份。

## 实现思路与分工

通过 `ExtensionAPI.registerCommand` 注册 `export-md`。命令从 `ctx.sessionManager.getBranch()` 获取当前分支，交由纯函数 `renderSessionMarkdown()` 筛选和渲染，再以 `writeFile(..., {flag: "wx"})` 独占创建目标。该方式在写入时阻止覆盖，包括并发同名写入和已有符号链接。

实现文件为 `packages/coding-agent/examples/extensions/session-markdown.ts`，从本地课程 CLI 使用 `-e` 明确加载。无需修改 Pi 核心循环、模型适配器或依赖文件。组内各自负责的文件、交付物和复核关系见 [分工表](team-plan.md)。

## 三条立项验收条件

| 编号与类别 | 操作或输入 | 预期结果 |
| --- | --- | --- |
| A1 正常使用 | 原版和小组版打开同一份样例；原版导出为 HTML，小组版运行 `/export-md 交接记录.md` | 原版不产生本需求的 Markdown；小组版得到四条按顺序编号的用户/助手文本，中文、空行和代码块保留，其他分支与工具等内容不出现 |
| A2 边界情况 | 空会话运行命令；同一非空会话重复导出到同名文件；再输入 `../越界.md`、`bad.txt`、`CON.md` | 空会话不建文件；重名提示且文件哈希不变；非法文件名被拒绝，当前目录外无新增导出文件 |
| A3 已有功能回归 | 加载扩展后，再运行原有 HTML 导出；比较导出前后会话消息 | HTML 导出仍成功；消息列表保持一致，导出不触发模型及工具执行 |

开发者已完成三类自测。实践08的最终验收须由非主要实现者在合并后的固定提交上重新检出、运行和署名记录；该结果不能用开发者自测替代。

## 项目记录

实践06需求为 [Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)，实现为 [PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6)。需求与四条指派给各自负责人的任务都在同一 public 小组仓库，并已加入 [Organization public 看板](https://github.com/orgs/tri-queens-code-lab/projects/1)。完整链接与当前进度见[项目入口](README.md)。
