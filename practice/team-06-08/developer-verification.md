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

曾验证官方 Pi 1.5.2 发布源包作为候选输入。它可通过类型检查，但早于课程基线中部分目录更新；[该次 CI](https://github.com/tri-queens-code-lab/pi-hunnu-2026/actions/runs/47069513994) 的其他工作区任务有9项模型目录测试失败，其余5项任务通过。没有删除这些测试或修改断言。

仅使用原课程缓存时，[完整CI](https://github.com/tri-queens-code-lab/pi-hunnu-2026/actions/runs/47071575765) 又发现 Together 的 Kimi K3 输出上限后来变为1048576，与课程测试固定的131072不同；同轮 Chord 有一项异步事件测试失败（此前两轮通过），保留记录并继续复核。

最终固定输入使用42个 provider 的原课程生成缓存（原 manifest 时间 `2026-11-23T08:39:15.987Z`），`together.json` 使用官方 Pi 1.5.2源包中的完整原文件。每个 provider 文件逐字节保留，由仓库自带函数重新计算组合 manifest；schema 6，43个 provider。打包为[小组公开构建数据第二版](https://github.com/tri-queens-code-lab/pi-hunnu-2026/releases/tag/course-model-data-c3cc-v2)，附两个来源及源包校验值；这是课程构建数据，不是上游官方软件发布。`dev/restore-course-models.mjs` 下载后校验整个包的 SHA-256：

```text
e69c0beaa766ac2e46d4f36752e590fd29f2a36911293d7569645064b085075c
```

校验通过后只提取模型 JSON 到 `packages/ai/src/providers/data`，并运行仓库自带数据校验。生成数据保持忽略，不提交到 Git；功能实现与既有测试断言未为此修改。包内不含会话、账号配置或可执行文件，模型 header 仅为静态客户端标识。随后使用 `npm run build:offline`，避免在线生成器再次替换固定输入。下载失败或校验不符立即报错，不回退到变化的在线数据。已有经校验数据包时可将本地路径作为脚本参数传入。

CI 同时从官方仓库获取与当前课程版本对应的 `v1.5.2` 标签，继续检查已发布 changelog；课程 fork 本身没有发布标签，不能取空标签或随上游最新版本漂移。

2026年12月3日对官方候选快照验证：数据校验、`npm run check`、`npm run build:offline` 均退出0；真实 CLI 的13项检查、4文件46项相关回归测试通过，但完整 CI 仍有上述9项目录差异。恢复课程缓存后，原样复跑失败所在的 `openai-completions-tool-choice.test.ts` 与 `qwen-token-plan-models.test.ts`，2文件169项全部通过。远端完整结果须以 PR 当前检查记录为准。

第一版课程缓存包的本机验证：匿名下载后 SHA-256 一致；空目录解包得到43个 provider 文件与 manifest；恢复脚本及数据校验退出0；`npm run check`、`npm run build:offline` 退出0；重新构建后的真实 CLI 13项检查全部通过。本机 Node 直接下载曾遇到 `ECONNRESET`，使用同一公开原包的本地路径可恢复；未关闭证书校验或降低校验要求。

第二版组合输入通过数据校验与 `npm run check`（退出0）；原样运行三个发生过目录差异的测试文件（上述两个文件及 `together-models.test.ts`），共3文件172项通过。另单独复跑 Chord 的 `test/remote/consumer.test.ts`，1文件98项通过，未修改其代码或断言。最终完整CI结果见实现PR当前检查。

第二版完整 CI 中，构建、coding-agent、durable、其他工作区和MCP五项任务通过。Chord 在原始并发下分别出现 SQLite 计时锚点和真实解压流事件到达的波动；同一提交重跑仍出现后者。本机分别单跑相关文件98项、28项均通过。CI 因此将 Chord 的文件 worker 数固定为1，减少共享 runner 的资源竞争，全部文件和原断言继续执行；没有添加自动重试或排除失败用例。最终结果仍以PR当前检查为准。
