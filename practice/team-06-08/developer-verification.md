# 苏可的 Markdown 导出开发验证

2026年12月3日，在 Windows、Node.js `v24.21.0`、课程源码基线 `c3cc91632d0a1950fb122605b190233f2aa0006e` 上完成。验证对象是通过课程 CLI 扩展加载器注册的实际命令；没有用直接调用渲染函数代替 CLI 集成验证。

## 验证方法

从课程源码运行 `npm run check`，退出码为0。Biome、依赖声明检查、导入与入口检查、安装锁检查、根目录及扩展示例的 TypeScript 检查、browser smoke check 均通过。

再运行 `npm run build:offline`，退出码为0，11个工作区包构建完成，CLI bundle 共84个文件，约9.4 MiB。该构建使用本机已缓存且通过检查的模型数据，未重新拉取最新目录。

构建后运行：

```powershell
node practice/team-06-08/dev/verify-cli.mjs
```

脚本在系统临时目录建立独立测试目录与 Pi 配置，先不加载新扩展检查原版，再显式加载 `session-markdown.ts`。通过真实 CLI RPC 发送命令，读取实际落盘文件并断言结果。每次运行建立新目录，避免旧文件造成假通过。公开样例由脚本人工构造，不包含私人会话或真实凭据，执行过程中不请求模型。

## 实测结果

| 编号 | 操作与检查 | 实际结果 |
| --- | --- | --- |
| B01 | 原版 `get_commands` 检查新命令 | 不含 `export-md` |
| B02 | 原版 `export_html` 输出到 `.md` 路径 | 内容仍是 HTML，含 `<!DOCTYPE html>` |
| B03 | 加载原版 `/handoff` 并在 RPC 调用 | 返回 `handoff requires interactive mode`；其 TUI 流程另按源码核对，未发起模型请求 |
| N01 | 显式加载扩展后查询命令 | 能发现 `export-md` |
| N02 | 同一样例导出 `交接记录.md` | 得到四条按顺序编号的用户/助手文本，中文、空行及代码块保留 |
| N03 | 检查构造的排除标识 | 其他分支、工具参数、工具结果、图片和思考标识均未出现在 Markdown |
| E01 | 重复导出到同名文件 | 提示未覆盖；原文件 SHA-256 不变 |
| E02 | 输入父目录路径、`.txt`、`CON.md` | 均收到无效文件名提示 |
| E03 | 导出到带引号的中文空格文件名 | 成功，内容与正常导出一致 |
| E04 | 省略文件名 | 生成 `pi-session-group9-markdown-demo.md` |
| R01 | 比较导出前后消息及事件 | 消息不变，没有模型启动或工具执行事件 |
| R02 | 加载扩展后执行原有 HTML 导出 | 成功生成 HTML |
| E05 | 空会话运行导出 | 提示没有可导出文本，不创建文件 |

以上13项均通过。机器可读摘要位于 [开发自测摘要](evidence/developer/summary.json)，真实 RPC 事件位于同目录的 `baseline-rpc.json`、`existing-handoff-rpc.json`、`modified-rpc.json`、`empty-rpc.json`，示例 Markdown 为 [交接记录](evidence/developer/sample-export.md)。路径在公开日志中以 `<repo>`、`<run>` 替换；测试标识都来自人工构造样例。

## 仓库完整测试入口的限制

另外单独运行了与本次改动相关的 `extensions-discovery.test.ts` 和 `export-html-cjk.test.ts`，2个文件、33项测试通过，退出码0。

额外运行 `bash ./test.sh`，脚本测试共66项，其中64项通过、2项失败，因而入口未继续执行后续工作区测试。`scripts/local-package-install.test.mjs` 使用 `spawnSync npm` 在本机 Windows 返回 `ENOENT`；`scripts/preview-packages.test.mjs` 调用 Git Bash 的 tar 时把 `C:` 视为远程地址，返回 `Cannot connect to C`。这两个脚本与基线一致，本次没有改动。完整测试入口没有全过，不能用13项功能自测代替该结论。

## 尚需独立完成的验证

胡嘉豪已在准备提交 `34caf4a96a6e69f2bd1af89eab84f205181e7e5a` 中完成12项独立测试（包含写入失败、纯图片/工具、真实分支切换），并留下[实现 PR 交叉评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)。苏可读取其原始测试文件，在相同包目录临时复跑，12项通过、0项失败，随后移除临时副本，未将其代码以苏可名义提交。正式测试文件仍由胡嘉豪通过自己的 PR 交付，谭同学复核。

谭同学负责从新检出目录复验已合并的固定交付版本，并保留真实截图。这些结果各自由本人署名提交，不计入开发者13项自测。

## 固定课程构建数据

实现 PR 首轮 CI 的在线模型目录移除了课程源码仍引用的模型，导致类型检查和原有测试失败。胡嘉豪另记录了其环境中实现分支与 main 基线逐行相同的37条 TypeScript 诊断；该历史日志保留，不将其描述为通过。

为使新目录和 CI 可复现，`dev/restore-course-models.mjs` 固定使用 [Pi 1.5.2 官方发布源包](https://github.com/earendil-works/pi/releases/download/v1.5.2/pi-1.5.2-source.tar.gz)，校验官方发布元数据对应的 SHA-256：

```text
da14b72e5d674959b64fc541e4a9241ac9fcdfa243431479119d3edb598b2231
```

校验通过后只提取 `packages/ai/src/providers/data` 的 JSON，并运行仓库自带数据校验。生成数据保持忽略，不提交到 Git；功能实现与既有测试断言未为此修改。随后使用 `npm run build:offline`，避免在线生成器再次替换固定输入。下载失败或校验不符立即报错，不回退到变化的在线数据。已有经校验源包时可将本地路径作为脚本参数传入。

CI 同时从官方仓库获取与当前课程版本对应的 `v1.5.2` 标签，继续检查已发布 changelog；课程 fork 本身没有发布标签，不能取空标签或随上游最新版本漂移。

2026年12月3日使用该官方快照重新验证：数据校验、`npm run check`、`npm run build:offline` 均退出0；构建11个包，CLI bundle 为84文件、约9.3 MiB。真实 CLI 的13项正常/边界/回归检查再次全部通过；`agent-session-concurrent.test.ts`、`agent-session-auto-compaction-queue.test.ts`、`extensions-discovery.test.ts`、`export-html-cjk.test.ts` 共4文件46项通过。以上为本机复验，远端 CI 的结果须以 PR 检查记录为准。
