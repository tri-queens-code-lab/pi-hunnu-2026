# 第9组 `/export-md` 独立运行说明

本文说明如何在一个新目录中安装依赖、构建课程版 Pi、加载会话 Markdown 导出扩展，并核对实际输出。正式验收必须使用组长公布的固定完整提交号；实现分支或开发者原目录只能用于合并前试跑，不能代替最终验收。

## 1. 环境与版本

| 项目 | 要求 |
| --- | --- |
| 操作系统 | Windows 10/11；以下命令使用 PowerShell 5.1 或 PowerShell 7 |
| Git | 可执行 `git --version`，并能访问 GitHub |
| Node.js | `22.19.0` 或更高版本；仓库根目录 `package.json` 的最低要求为 `>=22.19.0` |
| npm | 随所用 Node.js 安装；必须支持仓库根目录的 `package-lock.json` |
| Pi | 课程基线版本 `1.5.2` |
| 课程基线 | `c3cc91632d0a1950fb122605b190233f2aa0006e` |

本说明编写时的本机版本为 Node.js `v24.14.1`、npm `11.11.0`、Git `2.53.0.windows.2`。这些是记录值，不是必须完全相同的版本；Node.js 不得低于仓库声明的最低版本。

先检查环境：

```powershell
git --version
node --version
npm --version
```

## 2. 新目录检出固定版本

选择一个没有本项目文件的新目录。Windows 下建议使用简短的纯英文物理路径，例如 `C:\work`；不要用 `subst` 或目录联接伪装路径。不要复制其他成员的 `node_modules`、`dist`、模型数据或导出结果。

```powershell
Set-Location -LiteralPath 'C:\work'
git clone https://github.com/tri-queens-code-lab/pi-hunnu-2026.git pi-hunnu-2026-acceptance
Set-Location -LiteralPath '.\pi-hunnu-2026-acceptance'
git fetch origin
git switch --detach '<组长公布的固定完整提交号>'
git rev-parse HEAD
git status --short --branch
```

`git rev-parse HEAD` 必须与固定完整提交号完全一致，工作区应无修改。固定提交未公布前，不填写或猜测提交号，也不写“最终验收通过”。

若只做合并前试跑，可另建目录检出实现分支：

```powershell
git switch --detach origin/feature/session-markdown-suke
```

该结果只用于排查问题，不属于实践08固定版本验收。

## 3. 安装依赖

在仓库根目录执行，并在命令结束后立即保存退出码：

```powershell
npm ci --ignore-scripts
$npmCiExit = $LASTEXITCODE
"npm ci exit code: $npmCiExit"
```

预期 `$npmCiExit` 为 `0`。该命令按照锁文件重新安装依赖，不依赖其他开发目录中的缓存或 `node_modules`，同时不执行依赖生命周期脚本。安装完成后可确认课程包版本：

```powershell
node -p "require('./packages/coding-agent/package.json').version"
```

预期输出：

```text
1.5.2
```

## 4. 从源码构建

新检出目录使用课程固定模型数据恢复流程。四步都要执行，并在每一步结束后立即保存退出码；后续的版本查询或文件检查不能代替构建退出码：

```powershell
npm ci --ignore-scripts
$npmCiExit = $LASTEXITCODE
"npm ci exit code: $npmCiExit"

node .\practice\team-06-08\dev\restore-course-models.mjs
$restoreExit = $LASTEXITCODE
"restore exit code: $restoreExit"

npm run build:offline
$buildExit = $LASTEXITCODE
"build:offline exit code: $buildExit"

npm run check
$checkExit = $LASTEXITCODE
"check exit code: $checkExit"

Test-Path -LiteralPath '.\packages\coding-agent\dist\cli.js'
```

预期四个退出码均为 `0`，最后的文件检查输出 `True`。恢复脚本下载小组公开的 `course-model-data-c3cc-v2.tar.gz`，校验固定 SHA-256 后只提取模型 JSON；脚本不会执行下载内容。新目录不得跳过恢复步骤，也不得用其他开发目录的模型缓存冒充本次结果。

如果 Node 下载固定数据包时中断，在浏览器打开[课程模型数据发布页](https://github.com/tri-queens-code-lab/pi-hunnu-2026/releases/tag/course-model-data-c3cc-v2)，手动下载 `course-model-data-c3cc-v2.tar.gz`，然后把下载文件的完整路径传给同一个恢复脚本：

```powershell
node .\practice\team-06-08\dev\restore-course-models.mjs 'C:\Users\你的用户名\Downloads\course-model-data-c3cc-v2.tar.gz'
$restoreExit = $LASTEXITCODE
"restore exit code: $restoreExit"
```

脚本仍会核验同一个 SHA-256；只有 `$restoreExit` 为 `0` 才继续 `npm run build:offline`。下载失败、校验失败或构建失败时，应保留实际错误和非零退出码，不能只凭旧的 `dist\cli.js` 存在判定成功。

`build:offline` 的含义是构建阶段不再实时刷新模型目录；它只适用于前一步已成功恢复并校验完整固定数据的当前检出目录。

## 5. 启动并加载扩展

在仓库根目录运行：

```powershell
node .\packages\coding-agent\dist\cli.js --offline --approve -e .\packages\coding-agent\examples\extensions\session-markdown.ts
```

`-e` 后的路径是本功能扩展。启动后按 `Ctrl+O` 展开资源列表，或输入 `/` 查看命令；应能看到 `export-md`。若要实际生成新的助手回复，需要先在 Pi 中运行 `/login` 配置本人有权使用的模型。不要复制、提交或截图 `auth.json`、API Key、token。

## 6. 正常示例

使用不含隐私的公开样例，在同一分支依次输入：

````text
用户：请用一句话说明 Git 分支是什么。
助手：Git 分支是指向某个提交的可移动指针，让你可以独立开发而不影响其他分支。

用户：给出两行 PowerShell 示例，放在代码块中。
助手：
```powershell
git branch demo
git switch demo
```
````

上面的“助手”文本仅用于说明期望格式，不是假定 Pi 必须逐字生成的答案。实际操作时只输入两条用户问题，等待 Pi 分别回答，并先记住或截图本次会话中真实出现的用户与助手原文。确认形成两轮用户与助手消息后输入：

```text
/export-md 交接记录.md
```

预期提示：

```text
已导出 Markdown：交接记录.md。分享前请检查文本中的私人信息。
```

退出 Pi 后检查文件：

```powershell
Test-Path -LiteralPath '.\交接记录.md'
Get-Content -LiteralPath '.\交接记录.md' -Raw -Encoding UTF8
```

预期文件位于启动 Pi 时的当前目录，按顺序包含编号、`用户`/`助手`标题、两轮中文和代码围栏；导出的用户与助手内容必须与本次实际会话原文逐项核对，而不是与上面的示意回答强行比较。不应包含思考块、工具参数、工具结果、图片、系统消息或其他分支消息。导出不会调用模型，也不会改变当前会话。

文件名含空格时使用成对引号：

```text
/export-md "小组 交接.md"
```

不填写文件名时，使用 `pi-session-会话ID.md`。

## 7. 边界与回归核对

以下项目用于自查；最终结果记录在 `acceptance-tancanying.md`，并配真实截图。

### 空会话

新建空会话后输入：

```text
/export-md empty.md
```

预期提示当前分支没有可导出的文本，且 `empty.md` 不存在。

### 同名文件不覆盖

在非空会话首次导出后记录哈希，再重复相同命令：

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\交接记录.md'
```

预期第二次提示“文件已存在”及“未覆盖”，两次 SHA-256 完全相同。

### 非法目标被拒绝

分别输入：

```text
/export-md ../越界.md
/export-md bad.txt
/export-md CON.md
```

预期均提示只能填写当前目录内的 `.md` 文件名，不在父目录或当前目录创建这些目标。

### 原有 HTML 导出与会话不变

加载扩展后使用原有 `/export` 导出 HTML，预期仍生成可打开的 HTML 文件。分别在 Markdown 导出前后查看同一会话，用户和助手消息的数量、内容与顺序应一致。

## 8. 可重复的无模型检查

合并后的固定版本若包含开发者验证脚本，可在构建完成后运行：

```powershell
node .\practice\team-06-08\dev\verify-cli.mjs
$LASTEXITCODE
```

该脚本使用公开的人工构造会话和真实课程 CLI，不请求远端模型。它是开发自测的复核辅助，不能替代本人在新目录完成的真实 Pi 界面验收，也不能替代胡嘉豪的独立自动化测试。

## 9. 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| `node` 或 `npm` 找不到 | 安装 Node.js `22.19.0` 或更高版本，重新打开 PowerShell 后再检查版本 |
| `npm ci` 报网络或证书错误 | 检查 GitHub/npm 网络、代理和系统时间；不要复制其他人的 `node_modules` 代替安装 |
| 固定模型数据下载中断 | 从公开发布页手动下载 `course-model-data-c3cc-v2.tar.gz`，把完整路径传给恢复脚本；校验退出码为 `0` 后再构建 |
| 构建在 `fs.cpSync` 报 `EIO` 或 TypeScript 同时识别两套根路径 | 在真正的简短纯英文目录重新检出；不要用 `subst`、目录联接或其他路径映射绕过，因为它可能让同一源码被识别成两套模块 |
| `build:offline` 或 `npm run check` 失败 | 保留错误和紧跟命令保存的非零退出码；重新核对固定数据恢复是否成功，不用旧 `dist` 文件冒充成功 |
| `export-md` 不在命令列表 | 确认从仓库根目录启动，`-e` 路径完整，扩展文件存在，并且启动的是本次源码构建的 `dist\cli.js` |
| Pi 能启动但不能生成回复 | 使用 `/login` 配置合法模型访问，或仅运行无模型验证脚本；不得把凭据写入仓库或截图 |
| 空会话没有生成文件 | 这是预期行为；先形成至少一条可导出的用户或助手文本 |
| 提示文件已存在 | 扩展不会覆盖文件；换新文件名，或由操作者在确认内容后自行处理旧文件 |
| 路径或后缀被拒绝 | 只能提供当前目录内、不含路径的 `.md` 文件名，最长 100 字符，且不能使用 Windows 保留名 |
| 导出内容含私人信息 | 本功能不自动脱敏；分享前人工检查用户和助手原文，发现敏感内容时不要提交 |

## 10. 正式验收留痕

正式复验应同时记录：复验人、日期、课程基线、固定完整提交号、Node/npm/Git 版本、全新检出目录、每项操作、预期、实际结果和通过/失败结论。截图统一放入 `practice/team-06-08/evidence/tancanying/`，并从验收文档使用相对路径插入。
