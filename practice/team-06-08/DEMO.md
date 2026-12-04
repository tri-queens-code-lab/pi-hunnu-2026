# 第9组 `/export-md` 10—15分钟演示说明

本演示围绕同一个功能：课程版 Pi 增加 `/export-md [文件名.md]`，把当前分支的多轮用户和助手文本导出为 Markdown，便于小组交接。演示使用公开样例，不展示密钥、私人会话或 `auth.json`。

## 演示前准备

- 使用组长公布的固定完整提交号；若仍在评审阶段，开场明确说明当前只是 PR 版本。
- 按 [RUNNING.md](RUNNING.md) 在新目录安装、构建并启动，不复用开发者目录。
- 准备课程基线与改版两个独立目录，使用同一个无隐私样例。
- 提前清理演示目录中的 `交接记录.md`、`empty.md` 和 `regression.html`，避免旧文件干扰。
- 打开需求 [Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)、任务 [Issue #5](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/5)、实现 [PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6) 及[第9组公开看板](https://github.com/orgs/tri-queens-code-lab/projects/1)。
- 准备本人[文档 PR #7](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/7)、胡嘉豪[正式测试 PR #9](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9)、[历史测试 PR #8](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/8)及本人对 PR #9 的[正式评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9#pullrequestreview-6183897160)；未完成的记录不提前写成“通过”。

## 演示时间线

| 时间 | 内容 | 屏幕操作与讲解重点 |
| --- | --- | --- |
| 0:00—1:30 | 原版问题 | 说明手工复制易漏消息和打乱顺序；原版 `/copy` 只复制最后一条助手消息，`/export` 面向 HTML/JSONL，`/handoff` 不是按原文导出 Markdown |
| 1:30—3:00 | 相同输入的原版结果 | 在课程基线载入同一无隐私样例，展示没有 `/export-md`；把 HTML 导出路径写成 `.md`，打开后仍以 HTML 内容开头 |
| 3:00—6:30 | 改版正常流程 | 从新目录展示固定 SHA、构建退出码 `0`、扩展加载；使用同一多轮中文样例，运行 `/export-md 交接记录.md`，打开实际文件 |
| 6:30—9:00 | 边界行为 | 演示空会话不建文件、重名不覆盖且哈希不变、`../越界.md`、`bad.txt`、`CON.md` 被拒绝 |
| 9:00—10:30 | 回归检查 | 展示原有 HTML 导出仍正常；比较 Markdown 导出前后会话消息数量、内容和顺序未改变 |
| 10:30—12:30 | 协作记录 | 打开需求、看板、三人独立任务、实现 PR、测试 PR、文档/验收 PR及交叉评审，说明每个人实际负责的文件和复核关系 |
| 12:30—13:30 | 结论与限制 | 总结导出范围、不会调用模型、不会覆盖文件；强调导出不是备份或脱敏工具，分享前仍需人工检查 |

总时长约13分30秒。课堂时间缩短时，可省略部分安装输出，但不能省略固定提交号、真实导出文件、至少一个边界用例和协作链接。

## 1. 原版问题与相同输入

先说明交接场景：一名组员完成多轮问答后，希望把原始用户和助手文本放入仓库，让下一名组员直接阅读、编辑和比较。

课程基线：

```text
c3cc91632d0a1950fb122605b190233f2aa0006e
```

公开样例保持两轮：

````text
第1轮用户：请用一句话说明 Git 分支是什么。
第1轮助手：Git 分支是指向某个提交的可移动指针，让你可以独立开发而不影响其他分支。

第2轮用户：给出两行 PowerShell 示例，放在代码块中。
第2轮助手：
```powershell
git branch demo
git switch demo
```
````

其中“助手”回答仅用于说明演示格式，不要求 Pi 逐字生成。正式展示时应以两个目录中本次实际出现的会话原文为准，并核对导出文件与改版会话的用户、助手文本及顺序一致。

在原版中展示：

1. 命令列表中没有 `export-md`。
2. `/copy` 只能得到最后一条助手消息，无法一次保留完整多轮顺序。
3. 原有导出生成 HTML/JSONL；即使 HTML 输出文件名写成 `.md`，内容仍不是 Markdown。

讲解句：原版已有会话保存和 HTML 展示能力，但没有面向 Git 交接的文本型 Markdown 导出，因此本功能是补充明确场景，不替换原有导出。

## 2. 改版正常效果

先在 PowerShell 展示恢复、构建与检查结果。退出码必须紧跟对应命令保存；稍后运行 `git`、`node`、`npm` 版本命令后的 `$LASTEXITCODE` 不能证明构建成功：

```powershell
npm ci --ignore-scripts
$npmCiExit = $LASTEXITCODE
node .\practice\team-06-08\dev\restore-course-models.mjs
$restoreExit = $LASTEXITCODE
npm run build:offline
$buildExit = $LASTEXITCODE
npm run check
$checkExit = $LASTEXITCODE
"npm ci=$npmCiExit restore=$restoreExit build:offline=$buildExit check=$checkExit"

git rev-parse HEAD
node --version
npm --version
```

完整提交号应与组长固定版本一致，上面保存的四个退出码均应为 `0`。随后启动本地编译产物并明确加载扩展：

```powershell
node .\packages\coding-agent\dist\cli.js --offline --approve -e .\packages\coding-agent\examples\extensions\session-markdown.ts
```

使用与原版相同的两轮公开样例，输入：

```text
/export-md 交接记录.md
```

展示成功提示和实际 `交接记录.md`，逐项指出：

```powershell
Get-Content -LiteralPath '.\交接记录.md' -Raw -Encoding UTF8
```

- 用户与助手文本按当前分支原顺序编号；
- 中文、空行和代码围栏保留，并与本次实际会话原文核对；
- 不包含工具参数、工具结果、思考、图片、系统消息或其他分支；
- 命令不触发新的模型请求，也不改变会话。

## 3. 边界演示

### 空会话

在新空会话输入：

```text
/export-md empty.md
```

展示“没有可导出文本”的提示，再用 `Test-Path` 证明文件不存在。

### 同名文件不覆盖

在非空会话中先导出，再记录 SHA-256：

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\交接记录.md'
```

第二次执行相同导出命令，展示“文件已存在，未覆盖”，再次计算哈希。两次值必须完全一致。

### 非法目标

依次输入：

```text
/export-md ../越界.md
/export-md bad.txt
/export-md CON.md
```

展示三项均被拒绝，且父目录和当前目录没有意外文件。

## 4. 回归演示

加载扩展后执行原有 `/export`，生成并打开 HTML 文件，说明新增命令没有破坏已有导出。再对照导出前后的会话：

- 消息数量相同；
- 用户和助手文本相同；
- 顺序相同；
- 没有因导出增加模型回复或工具消息。

## 5. Issue、PR与评审记录

按以下顺序打开，避免只展示最终代码而看不出协作过程：

1. [共同需求 #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)：展示统一范围、三类验收条件和课程基线。
2. [第9组公开看板](https://github.com/orgs/tri-queens-code-lab/projects/1)：展示需求及四条任务从 Todo、In Progress、In review 到 Done 的真实状态。
3. [本人任务 #5](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/5)：展示 `RUNNING.md`、新目录验收、截图和 `DEMO.md` 的责任边界。
4. [实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6)：展示苏可的实现和开发自测，以及胡嘉豪对实现的独立评审。
5. [胡嘉豪正式测试 PR #9](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9)：展示独立自动化测试；指出本人在固定提交上实际执行的命令、12 项结果、退出码和[正式评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9#pullrequestreview-6183897160)。[PR #8](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/8)仅作为测试先合入实现分支的历史记录保留。
6. [本人文档 PR #7](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/7)：展示苏可按运行步骤复核的记录。
7. 本人固定版本验收 PR：展示新的检出目录、固定完整 SHA、真实截图及正常、边界、回归三类结论。

讲解时明确三人分工：苏可负责需求、实现和集成；胡嘉豪负责独立测试及实现评审；谭灿英负责运行说明、新目录独立验收和演示说明。三人的报告和证据不混写。

## 6. 结尾说明

结论控制在一分钟内：

> `/export-md` 解决的是当前分支多轮文本的本地交接问题。它保留中文、顺序和代码块，拒绝覆盖与非法目标，不导出工具和思考数据，也不调用模型。原有 HTML 导出和会话内容保持不变。导出文件仍可能含有用户原文中的私人信息，因此提交前必须人工检查；它不是自动脱敏器，也不是可恢复的会话备份。

若演示结果与预期不符，当场记录实际现象和固定提交号，结论写“失败/待修复”，回到对应任务或 PR 处理，不用旧截图替代。
