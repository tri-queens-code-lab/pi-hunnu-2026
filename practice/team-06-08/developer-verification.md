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

胡嘉豪负责把独立测试纳入仓库测试框架，并运行至少一个相关用例后评审实现 PR；还应增加写入失败、只含图片/工具的分支等补充测试。谭同学负责从新检出目录复验已合并的固定交付版本，并保留真实截图。这些结果完成后各自由本人署名提交，不计入本次开发者13项自测。
