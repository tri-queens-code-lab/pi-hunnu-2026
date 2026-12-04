# `/export-md` 固定版本独立验收记录（谭灿英）

> 状态：已完成固定版本新目录独立验收，正常、边界和回归三类用例均通过。

## 1. 验收身份与版本

| 项目 | 记录 |
| --- | --- |
| 复验人 | 谭灿英（GitHub：`ttt587`） |
| 复验日期 | 2026-12-04（Asia/Shanghai） |
| 第9组共同需求 | [Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1) |
| 本人任务 | [Issue #5](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/5) |
| 课程原版基线 | `c3cc91632d0a1950fb122605b190233f2aa0006e` |
| 功能待测固定提交 | `9fc27e732326e261e522648055aa7d23c0e095ec` |
| 固定版本记录 | [Issue #3 评论](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/3#issuecomment-7403371981) |
| 新增验收证据提交 | `0fbddb1ca5d91ae1aaefac5e95d0de925a5c128d` |
| 验收分支 | `acceptance/session-markdown-tancanying`（从固定提交建立） |

验收使用两个新建的简短英文物理目录，不复用开发目录：

- 小组版：`C:\pi-hunnu-2026-tcy-final`
- 课程原版：`C:\pi-hunnu-2026-tcy-baseline`

## 2. 环境、检出、构建与检查

环境版本：Windows、Windows PowerShell 5.1.26100.9818、Git 2.53.0.windows.2、Node.js v24.14.1、npm 11.11.0、Pi 1.5.2。

在小组版新目录执行：

```powershell
git switch --detach 9fc27e732326e261e522648055aa7d23c0e095ec
git rev-parse HEAD
git switch -c acceptance/session-markdown-tancanying

npm ci --ignore-scripts
$installExit = $LASTEXITCODE

node practice/team-06-08/dev/restore-course-models.mjs C:\pi-hunnu-2026-tcy-final\course-model-data-c3cc-v2.tar.gz
$restoreExit = $LASTEXITCODE

npm run build:offline
$buildExit = $LASTEXITCODE

npm run check
$checkExit = $LASTEXITCODE

"install=$installExit restore=$restoreExit build=$buildExit check=$checkExit"
```

实际结果：

- `git rev-parse HEAD` 返回完整固定提交 `9fc27e732326e261e522648055aa7d23c0e095ec`。
- 固定数据包 SHA-256 为 `E69C0BEAA766AC2E46D4F36752E590FD29F2A36911293D7569645064B085075C`。
- 依赖安装退出码 `0`。
- 固定模型数据恢复并校验通过，退出码 `0`。
- `npm run build:offline` 完成，生成 `packages\coding-agent\dist\bundle`（84 files，9.4 MiB），退出码 `0`。
- `npm run check` 检查 2584 个文件且无需修复，退出码 `0`。

证据：

- ![固定提交、环境、依赖安装和数据恢复](evidence/tancanying/S1a-fixed-sha-install-restore.png)
- ![离线构建、代码检查和退出码](evidence/tancanying/S1b-build-check-exit-codes.png)

## 3. 公开构造样例

正常与回归验收使用本人现场创建的无隐私公开构造样例，不含真实私人会话、密钥或 `auth.json`。课程原版和小组版使用相同的四条用户/助手消息：

| 顺序 | 角色 | 文本 |
| --- | --- | --- |
| 1 | 用户 | `准备发布前要做什么？` |
| 2 | 助手 | `先构建。`，随后为 `powershell` 代码块 `npm run build` |
| 3 | 用户 | `构建通过了。`、空行、`接下来呢？` |
| 4 | 助手 | `运行定向测试。` |

原始会话文件 SHA-256：`A37068C3F923C10B9D118B80CE058ABF53BB667CBD7B096A0417DCE50983B6EF`。

## 4. 正常用例：课程原版与小组版对照

### 4.1 课程原版

操作：在 `C:\pi-hunnu-2026-tcy-baseline` 检出课程基线，使用同一公开样例启动真实 Pi，不加载小组扩展；在命令输入框键入 `/export-md` 但不回车。

预期：四条消息、中文、角色顺序和代码块可见；扩展列表没有 `session-markdown.ts`；`/export-md` 没有命令候选。

实际：本人在课程基线真实 Pi 界面载入同一公开样例，四条消息、中文、角色顺序和代码块均可见；扩展列表没有 `session-markdown.ts`。输入 `/export-md` 时没有命令候选；一次误按回车后，原版将其当作普通用户消息并尝试请求模型，进一步证明它不是原版命令。该请求因当前地区限制失败，不影响本项功能对照，也未暴露密钥或私人内容。

结论：通过。

证据：

- ![课程原版载入相同公开样例](evidence/tancanying/S2a-baseline-same-session.png)
- ![课程原版没有 export-md 命令候选](evidence/tancanying/S2b-baseline-no-export-md-command.png)

### 4.2 小组版正常导出

启动命令：

```powershell
node .\packages\coding-agent\dist\cli.js --offline --approve --tui-mode regular --session .\acceptance-work\normal.jsonl -e .\packages\coding-agent\examples\extensions\session-markdown.ts
```

Pi 中执行：

```text
/export-md 交接记录.md
```

预期：启动区显示 `session-markdown.ts`；成功创建 Markdown；四条消息按原角色和顺序导出；中文、空行与代码块不变。

预检实际结果：Pi 提示 `已导出 Markdown：交接记录.md。分享前请检查文本中的私人信息。`；文件包含 4 个按顺序编号的用户/助手标题，代码块保持为 `powershell`；文件 SHA-256 为 `C76EB0C0C458A07FBE99155676BE05C0634960D61564F6BD9AAFBB019CF0E78B`。

本人现场实际：真实 Pi 启动区显示 `session-markdown.ts`；执行命令后提示 `已导出 Markdown：交接记录.md。分享前请检查文本中的私人信息。`。使用 PowerShell 5.1 的 `Get-Content -Encoding UTF8` 打开实际文件，确认 4 条消息按 `用户 → 助手 → 用户 → 助手` 排列，中文、空行和 `powershell` 代码块与公开样例一致；文件 SHA-256 与预检值一致。

结论：通过。

证据：

- ![小组版真实 Pi 正常导出](evidence/tancanying/S3-modified-export-success.png)
- ![实际 Markdown 内容与哈希](evidence/tancanying/S4-exported-markdown.png)

## 5. 边界用例

| 用例 | 操作 | 预期 | 预检实际结果 | 本人现场结论 | 证据 |
| --- | --- | --- | --- | --- | --- |
| 空会话 | 新建空会话后执行 `/export-md empty.md` | 提示无可导出文本；不创建文件 | 本人现场运行时 Pi 提示“当前分支没有可导出的用户或助手文本；未创建文件。”；退出后 `Test-Path` 返回 `False`，空会话目录文件数为 `0` | 通过 | [Pi 提示](evidence/tancanying/S5a-empty-session-warning.png)、[磁盘检查](evidence/tancanying/S5b-empty-session-no-file.png) |
| 同名不覆盖 | 已有 `交接记录.md` 时再次执行同一命令，并比较前后 SHA-256 | 拒绝覆盖，哈希不变 | 本人现场运行时 Pi 提示文件已存在且未覆盖；操作前后均为 `C76EB0C0C458A07FBE99155676BE05C0634960D61564F6BD9AAFBB019CF0E78B`，比较结果为 `unchanged=True` | 通过 | [Pi 警告和操作前哈希](evidence/tancanying/S6a-no-overwrite-warning-before-hash.png)、[操作后哈希比较](evidence/tancanying/S6b-no-overwrite-hash-unchanged.png) |
| 父目录路径 | `/export-md ../越界.md` | 拒绝 | 本人现场运行时 Pi 拒绝路径；退出后检查父目录，`parentEscape=False` | 通过 | [三项 Pi 拒绝提示](evidence/tancanying/S7a-invalid-targets-rejected.png)、[三项磁盘检查](evidence/tancanying/S7b-invalid-targets-no-files.png) |
| 非 `.md` 后缀 | `/export-md bad.txt` | 拒绝 | 本人现场运行时 Pi 拒绝非 `.md` 后缀；`badSuffix=False` | 通过 | 同上 |
| Windows 保留名 | `/export-md CON.md` | 拒绝 | 本人现场运行时 Pi 拒绝 Windows 保留名；`reservedName=False` | 通过 | 同上 |

## 6. 回归用例

### 6.1 原有 HTML 导出

操作：在已加载新扩展的小组版 Pi 中执行：

```text
/export regression.html
```

预期：原有 HTML 导出成功，文件为 HTML。

本人现场实际结果：Pi 提示 `Session exported to: regression.html`；文件大小 297398 字节，首行为 `<!DOCTYPE html>`，SHA-256 为 `A232DDACBF46B91EC889336AC47CD3EAF227F02E2372222EDC278020638258D7`。

结论：通过。

### 6.2 导出前后会话不变

操作：比较导出前保存的会话 SHA-256、消息数量、角色与内容和导出后的同一会话文件。

预期：导出命令不增加、删除或重排会话消息。

本人现场实际结果：导出前后的会话 SHA-256 均为 `A37068C3F923C10B9D118B80CE058ABF53BB667CBD7B096A0417DCE50983B6EF`，比较结果为 `sessionUnchanged=True`。因为整个 JSONL 文件哈希未变，消息数 4、角色顺序 `user → assistant → user → assistant`、文本和代码块内容均未改变。

结论：通过。

证据：

- ![真实 Pi 原有 HTML 导出成功及导出前会话哈希](evidence/tancanying/S8a-html-export-success-before-hash.png)
- ![HTML 首行、文件哈希及会话不变检查](evidence/tancanying/S8b-html-session-regression.png)

## 7. 三类验证分别记录

### 7.1 胡嘉豪的 12 项独立自动化测试

- 正式测试交付：[PR #9](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9)
- 本人正式评审：[PR #9 Review](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9#pullrequestreview-6183897160)
- 复核提交：`d34ad8f93639c608a7a479d31540863f9909bb22`
- 实际命令（在 `packages/coding-agent` 运行）：

```powershell
node ../../node_modules/vitest/dist/cli.js --run test/session-markdown-extension.test.ts
```

- 实际结果：1 个测试文件通过，12/12 项测试通过，退出码 `0`。
- [PR #8](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/8)仅保留为测试先合入实现分支的历史记录。

### 7.2 固定版本的 13 项真实 CLI 检查

实际命令：

```powershell
node .\practice\team-06-08\dev\verify-cli.mjs
$LASTEXITCODE
```

实际结果：B01—B03、N01—N03、E01—E05、R01—R02 共 13 项全部显示 `PASS`，汇总为 `13 checks passed`，退出码 `0`。该脚本使用公开构造会话和真实课程 CLI，不请求模型；它是命令行复核，不能替代本次真实 Pi 界面验收。

### 7.3 本次真实 Pi 界面验收

本节只依据第 4—6 节由本人在新目录现场运行并截取的真实界面证据。正常、边界和回归三类用例均通过；相关截图均位于 `evidence/tancanying/`，不以 12 项自动化测试或 13 项 CLI 检查代替界面验收。

## 8. 最终结论

本人在固定提交 `9fc27e732326e261e522648055aa7d23c0e095ec` 的全新短路径检出目录完成了依赖安装、固定数据恢复、离线构建、代码检查及真实 Pi 界面验收。课程原版与小组版使用同一公开构造样例；小组版正常导出保留多轮中文、角色顺序、空行和代码块。空会话、同名不覆盖、非法路径、非 `.md` 后缀和 Windows 保留名均按预期处理；原有 HTML 导出正常，导出前后会话文件哈希不变。

结论：固定版本正常、边界和回归三类验收全部通过。截图经核对不包含密钥、私人会话或 `auth.json`。
