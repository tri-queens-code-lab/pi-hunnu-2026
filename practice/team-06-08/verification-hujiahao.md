# 实践 07｜`/export-md` 独立测试与交叉评审

胡嘉豪（`HNNU-OD`），第 9 组。2026-12-03 在新检出目录完成本轮复跑。**本人独立测试 12/12 通过，真实 CLI 协助复核 13/13 通过，构建和根目录检查退出码均为 0。** 完整测试入口在 Windows 下仍有两项脚本失败，详见下文。

- 实际待测实现：`98b51d017ff52d8eda2c50070f38e28a530dbc9e`，来自 [实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6)。测试结果只对应该 SHA。
- 正式测试分支：`test/session-markdown-hujiahao`。原准备提交 `34caf4a96a6e69f2bd1af89eab84f205181e7e5a` 的 12 项测试原样迁入，未改动功能实现。
- [共同需求 #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)、[本人任务 #4](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/4)、[第 9 组公开看板](https://github.com/orgs/tri-queens-code-lab/projects/1)。
- [本人在实现 PR #6 上的已有交叉评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)。本轮日志补充了实现者修订后的实际复跑结果。

## 本轮环境与命令

Windows、PowerShell、Node `v24.15.0`、npm `11.12.1`、Git `2.53.0.windows.2`、Vitest `4.1.12`。先按锁文件执行 `npm.cmd ci --ignore-scripts`，再使用实现分支提供的恢复脚本。课程模型 JSON 压缩包的 SHA-256 为 `e69c0beaa766ac2e46d4f36752e590fd29f2a36911293d7569645064b085075c`，脚本已验证哈希与模型数据。未修改依赖锁文件、生成模型源码或任何功能实现。

| 位置 | 命令 | 本轮实际结果 | 退出码及日志 |
| --- | --- | --- | --- |
| 根目录 | `npm.cmd ci --ignore-scripts` | 安装锁定依赖；保留 npm 的已有配置、审计提示 | 0；[安装](evidence/hujiahao/formal-20261203/npm-ci.txt) |
| 根目录 | `node practice/team-06-08/dev/restore-course-models.mjs` | 固定快照哈希和模型 JSON 校验通过 | 0；[恢复](evidence/hujiahao/formal-20261203/restore.txt) |
| 根目录 | `npm.cmd run build:offline` | 11 个工作区包构建完成，CLI bundle 生成 | 0；[构建](evidence/hujiahao/formal-20261203/build.txt) |
| 根目录 | `npm.cmd run check` | 格式、依赖、导入、类型与 browser smoke 检查通过；Biome 未修改文件 | 0；[完整检查](evidence/hujiahao/formal-20261203/check.txt) |
| `packages/coding-agent` | `node ../../node_modules/vitest/dist/cli.js --run test/session-markdown-extension.test.ts` | 1 文件，12 通过，0 失败；17:16:25 开始，Vitest 用时 796ms | 0；[独立测试](evidence/hujiahao/formal-20261203/vitest.txt) |
| 根目录 | `node practice/team-06-08/dev/verify-cli.mjs ../.work/session-markdown-cli-formal` | 真实 CLI RPC 13 项通过，未调用模型 | 0；[CLI](evidence/hujiahao/formal-20261203/cli.txt) |
| 根目录（Git Bash） | `bash ./test.sh` | 脚本测试 64 通过、2 失败，工作区套件未继续执行 | 1；[完整测试入口](evidence/hujiahao/formal-20261203/test-sh.txt) |

## 本人独立自动化测试

[测试代码](../../packages/coding-agent/test/session-markdown-extension.test.ts)由本人原准备提交迁入，从真实注册函数取出命令 handler，模拟注册、通知与空闲等待，使用真实的内存 `SessionManager` 和临时文件系统。各用例独立建目录、结束后清理；不请求模型，不使用真实私密会话。

| 场景 | 验证的实际结果 |
| --- | --- |
| 多轮中文、空行和代码块，使用带引号的 `发布 交接.MD` | 四轮文本及角色编号逐行匹配预期，保留代码围栏和空行，会话未变，成功通知包含文件名 |
| 空白和纯图片消息 | 提示没有可导出文本，无文件产生 |
| 文图混合、思考、工具调用和工具结果 | 文件仅有可见用户与助手文字，省略无文字的工具调用轮次 |
| 当前分支隔离和默认路径 | 默认创建 `pi-session-test-session.md`，只含共享祖先和选中分支的回复，保留原来的分支状态 |
| 已存在的 `handoff.md` | 文件内容仍为“保留原文”，收到未覆盖警告 |
| 非法路径和后缀（6 个用例） | `../escape.md`、`..\escape.md`、`child/report.md`、`CON.md`、`notes.txt`、`notes.md.txt` 均提示文件名无效，工作目录和相邻目录无导出文件 |
| 合法文件名、实际写入失败 | 指向不存在的临时工作目录，收到一次“导出失败”错误提示，未创建文件 |


## 真实 CLI 的输入、输出与交叉复核

本段使用开发者提供的复现脚本，作为独立运行的集成协助复核；**13 项结果不计入本人独立编写的 12 项测试**。脚本通过真实 CLI RPC 对人工构造的多轮会话操作。

| 输入 | 实际观察 |
| --- | --- |
| 原版调用 `get_commands`，再调用 `export_html` 写入 `baseline.md` | 没有 `export-md` 命令，落盘文件以 `<!DOCTYPE html>` 开头 |
| 显式加载原有扩展后输入 `/handoff 为组员导出 Markdown 交接记录` | RPC 通知 `handoff requires interactive mode` |
| 加载新扩展后输入 `/export-md 交接记录.md` | 成功导出 4 条编号文本，顺序为“交接给组员”“启动说明”“请继续说明”“下一步”。PowerShell 代码围栏及其中的 `node .\packages\coding-agent\dist\cli.js` 保留，工具、思考、图片和另一分支的标记均未出现在产物中 |
| 重复导出，再输入 `../越界.md`、`bad.txt`、`CON.md` | 同名文件提示“未覆盖”，重试前后哈希相同。非法文件名均被拒绝 |
| 比较导出前后的消息，再调用原有 `export_html` | 消息列表一致，未出现 Agent 启动或工具执行事件，HTML 正常落盘 |


本轮保留 [人工输入 JSONL](evidence/hujiahao/formal-20261203/cli-input.jsonl)、[实际 Markdown 产物](evidence/hujiahao/formal-20261203/cli-export.md)、[实际 RPC 请求和事件](evidence/hujiahao/formal-20261203/cli-rpc.json)及 [13 项结构化结果](evidence/hujiahao/formal-20261203/cli-summary.json)。

## 问题、历史结果与结论

本轮定向测试未发现 `/export-md` 的新增问题。构建和 `npm.cmd run check` 在固定课程模型快照下已通过。npm 仍提示不识别已有的 `min-release-age-exclude` 配置，以及锁定依赖的审计结果；未为消除提示改动配置或依赖。

完整入口 `bash ./test.sh` 在脚本阶段退出 1：`scripts/local-package-install.test.mjs` 出现 `spawnSync npm ENOENT`；`scripts/preview-packages.test.mjs` 中 GNU tar 把 Windows 的 `C:` 路径误作远程主机。这两项与实现 PR 已记录的 Windows 问题一致，当前日志保留了完整错误。它们位于本人任务范围外，本次没有改动这些脚本，也没有将整个仓库测试表述为全部通过。

准备阶段验证的是 `3fb99f14863bdad30e7e2ce115d549bcb25a8287`，随后在 `bdcc21193a505a3a1956bc69c2c0d7db01212e5b` 复跑 12 项。旧模型目录下实现版本与课程 `main` 基线均出现相同的 37 条 AI 测试类型诊断。[历史 Vitest](evidence/hujiahao/vitest.txt)和[历史基线对照](evidence/hujiahao/check-comparison.txt)原样保留，**这些是历史记录，不是本轮检查结论**。

正式测试材料包含本人测试文件、本页和本人证据目录。实现 PR #6 未合并时可先针对其分支评审测试差异；最终进入 `main` 仍依赖 #6 先合并，并由 ttt587 实际复跑及评审，不能提前视为通过他人验收或关闭任务 #4。

[本轮来源与退出码](evidence/hujiahao/formal-20261203/provenance.json)、[证据 SHA-256 清单](evidence/hujiahao/formal-20261203/sha256.csv)。日志仅统一换行、移除 ANSI 控制码和替换检出路径，不更改测试结果。本文由 AI 辅助整理，结论按本轮实际运行记录。
