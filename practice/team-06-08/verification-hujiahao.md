# 实践 07｜`/export-md` 独立测试与交叉评审

胡嘉豪（`HNNU-OD`），第 9 组。验证对象为 `feature/session-markdown-suke` 的提交 `3fb99f14863bdad30e7e2ce115d549bcb25a8287`。基线为课程 `main` 提交 `c3cc91632d0a1950fb122605b190233f2aa0006e`。

- [共同需求 #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)
- [本人任务 #4](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/4)
- [第 9 组公开看板](https://github.com/orgs/tri-queens-code-lab/projects/1)
- [实现 PR #6 上的交叉评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)

## 实现合并前的验证环境与命令

Windows（10.0.26300）、PowerShell、Node `v24.15.0`、npm `11.12.1`、Git `2.53.0.windows.2`、Vitest `4.1.12`。在独立检出目录安装项目锁定的依赖，离线构建使用本机已有且通过构建检查的模型目录。CLI 与 Vitest 都使用人工会话数据，未发起模型请求。

| 位置 | 命令 | 实际结果 | 退出码 |
| --- | --- | --- | --- |
| 仓库根目录 | `npm.cmd run build:offline` | 构建成功，生成 CLI 与 bundle | 0 |
| 仓库根目录 | `node practice/team-06-08/dev/verify-cli.mjs` | 13 项通过，0 项失败 | 0 |
| `packages/coding-agent` | `node ../../node_modules/vitest/dist/cli.js --run test/session-markdown-extension.test.ts` | 1 个测试文件，12 项通过，0 项失败 | 0 |
| 仓库根目录（实现提交和新增用例） | `npm.cmd run check` | 根 TypeScript 检查报告 37 条既有 AI 测试诊断 | 1 |
| 仓库根目录（基线提交） | `npm.cmd run check` | 与实现分支相同的 37 条诊断 | 1 |

## CLI 交叉评审

在已构建的源码目录运行开发者的复现脚本，让真实 CLI RPC 处理同一份人工构造的多轮会话。对照两次运行分别禁用和加载 Markdown 导出扩展。

| 输入 | 实际观察 |
| --- | --- |
| 原版调用 `get_commands`，再调用 `export_html` 写入 `baseline.md` | 没有 `export-md` 命令，落盘文件以 `<!DOCTYPE html>` 开头 |
| 显式加载原有扩展后输入 `/handoff 为组员导出 Markdown 交接记录` | RPC 通知 `handoff requires interactive mode` |
| 加载新扩展后输入 `/export-md 交接记录.md` | 成功导出 4 条编号文本，顺序为“交接给组员”“启动说明”“请继续说明”“下一步”。PowerShell 代码围栏及其中的 `node .\packages\coding-agent\dist\cli.js` 保留，工具、思考、图片和另一分支的标记均未出现在产物中 |
| 重复导出，再输入 `../越界.md`、`bad.txt`、`CON.md` | 同名文件提示“未覆盖”，重试前后哈希相同。非法文件名均被拒绝 |
| 比较导出前后的消息，再调用原有 `export_html` | 消息列表一致，未出现 Agent 启动或工具执行事件，HTML 正常落盘 |

## 独立自动化测试

[测试代码](../../packages/coding-agent/test/session-markdown-extension.test.ts)从真实注册函数取出命令 handler，模拟注册、通知和空闲等待，使用真实的内存 `SessionManager` 与临时文件系统。各用例独立建目录，运行后清理。

实现分支新增协作文档提交 `bdcc21193a505a3a1956bc69c2c0d7db01212e5b` 后再次运行同一条 Vitest 命令，仍为 12 项通过、0 项失败，退出码为 0。该提交未变更导出实现和 CLI 验证脚本。

[Vitest 实际输出](evidence/hujiahao/vitest.txt)保留了这次复跑的命令、结果和退出码。

| 场景 | 验证的实际结果 |
| --- | --- |
| 多轮中文、空行和代码块，使用带引号的 `发布 交接.MD` | 四轮文本及角色编号逐行匹配预期，保留代码围栏和空行，会话未变，成功通知包含文件名 |
| 空白和纯图片消息 | 提示没有可导出文本，无文件产生 |
| 文图混合、思考、工具调用和工具结果 | 文件仅有可见用户与助手文字，省略无文字的工具调用轮次 |
| 当前分支隔离和默认路径 | 默认创建 `pi-session-test-session.md`，只含共享祖先和选中分支的回复，保留原来的分支状态 |
| 已存在的 `handoff.md` | 文件内容仍为“保留原文”，收到未覆盖警告 |
| 非法路径和后缀（6 个用例） | `../escape.md`、`..\escape.md`、`child/report.md`、`CON.md`、`notes.txt`、`notes.md.txt` 均提示文件名无效，工作目录和相邻目录无导出文件 |
| 合法文件名、实际写入失败 | 指向不存在的临时工作目录，收到一次“导出失败”错误提示，未创建文件 |

## 问题与结论

定向测试与 CLI 复跑均符合预期。合并前，根目录检查在 TypeScript 阶段停止。完全相同的 37 条诊断在当时的 `main` 基线复现，均位于 `packages/ai/test/`。例如 `abort.test.ts` 引用的 `devstral-medium-latest` 与本机模型目录类型不一致。实现分支没有改动该包，记录为基线检查问题。

[根目录检查对照日志](evidence/hujiahao/check-comparison.txt)保留了两次检查的提交号、退出码和诊断文本的 SHA-256。两次诊断逐行相同，日志附上完整的 37 条诊断，方便逐条核对。

## 实现合并后的正式测试复跑

正式测试分支从 `origin/main` 的 `cc653bf6195cb9ae02c5a75bf4e0525ef3cc6496` 建立。该提交合入了实现 PR #6。测试代码来自准备提交 `34caf4a96a6e69f2bd1af89eab84f205181e7e5a`。本次在 Windows PowerShell、Node `v24.15.0`、npm `11.12.1`、Vitest `4.1.12` 上依次运行下表命令。

| 位置 | 命令 | 实际结果 | 退出码 |
| --- | --- | --- | --- |
| 仓库根目录 | `node practice/team-06-08/dev/restore-course-models.mjs` | 下载并校验固定模型数据，脚本报告模型数据有效 | 0 |
| 仓库根目录 | `npm.cmd run build:offline` | 离线构建成功，CLI bundle 共 84 个文件，约 9.4 MiB | 0 |
| 仓库根目录 | `npm.cmd run check` | 完整检查通过，含根项目和扩展示例的 TypeScript 检查及 browser smoke check | 0 |
| `packages/coding-agent` | `node ../../node_modules/vitest/dist/cli.js --run test/session-markdown-extension.test.ts` | 1 个测试文件，12 项通过，0 项失败 | 0 |

恢复脚本核验的数据包 SHA-256 为 `e69c0beaa766ac2e46d4f36752e590fd29f2a36911293d7569645064b085075c`。恢复后重新检查，历史 37 条诊断均未再出现。npm 仍提示当前版本不识别 `min-release-age-exclude` 配置，构建与检查均以退出码 0 结束。

- [模型恢复、离线构建与根目录检查日志](evidence/hujiahao/check-comparison.txt)
- [定向 Vitest 复跑日志](evidence/hujiahao/vitest.txt)
