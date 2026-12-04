# 第9组 Markdown 导出集成与提交检查

苏可负责最终集成。必须在另一组员完成实际评审、各任务合并、非主要实现者完成固定版本复验之后，再向老师提交实践08的完成结论。

## 当前版本

- 课程基线：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- 实现分支：`feature/session-markdown-suke`
- 实现、测试、文档集成合并点：`847023d62259b669ea2c60d24c0dec7aa683f3fb`。
- 已通过独立验收的完整功能提交：`9fc27e732326e261e522648055aa7d23c0e095ec`，见[集成任务 #3 的固定记录](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/3#issuecomment-7403371981)。验收人按该完整 SHA 检出，未用移动中的 main 替代。
- 最终验收人：谭灿英 `ttt587`，2026-12-04在两个新目录完成并署名。
- 验收材料 PR #10 头提交：`e975252b04bc888b1508f60db4a572452f71cea8`；合并提交：`e3c7ec1245c28d60a6e4f0299e86fc0c55244c4e`。材料与后续入口更新不改变上述受验功能 SHA。

## 集成前

- [x] 把现有课程分支 `main` 设为默认分支，保留 `course-main`。
- [x] 在 public 小组仓库创建实践06[需求 Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)，附需求文档链接。
- [x] 建立 [Organization public Board](https://github.com/orgs/tri-queens-code-lab/projects/1)，状态为 Todo、In Progress、In review、Done，小组组织成员可编辑。
- [x] 创建苏可开发 #2、苏可集成 #3、胡嘉豪测试 #4、谭同学文档验收 #5，各自指定 Assignee。
- [x] 将需求 #1 和全部任务 #2—#5 加入同一个 public 看板，按实际进度设置状态，未提前标记 Done。
- [x] 创建苏可[实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6) 到默认 `main`，附复现步骤、检查结果、需求和任务链接。
- [x] 胡嘉豪实际运行用例并在实现 PR 留下[输入、结果、意见](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)；苏可另复跑其12项测试通过。
- [x] 苏可已回应评审，公开构建修复与复验结果；实现合并及自动检查结果见 PR #6，集成时核对其实际状态。
- [x] 胡嘉豪[正式测试 PR #9](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9) 已由谭同学[复跑12项并批准](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9#pullrequestreview-6183897160)，胡嘉豪[回应](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9#issuecomment-7402514467)后合入 main。
- [x] 谭同学[文档 PR #7](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/7) 已由苏可[复核并批准](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/7#pullrequestreview-6182995253)后合入 main。
- [x] ttt587 完成新目录固定版本的最终验收，苏可逐项复核报告和14张现场截图，[批准 PR #10](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/10#pullrequestreview-6186720505)后合入 main。
- [x] [需求 #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1) 已记录结论、固定版本和验收证据，需求及四条任务均已按 completed 关闭。
- [x] 已在登录后的 public 看板核对：Todo、In Progress、In review 均为0，Done为5。
- [x] 三人实践07个人提交已齐全：苏可 #539、胡嘉豪 #544、谭灿英 #546。
- [x] 苏可已统一提交[实践08小组验收 #547](https://github.com/hunnuOpenSourceSoftware2026/assignments/issues/547)，附完整版本、运行/截图、验证/评审及逐人成果链接。

## 最终验收结论

正常、边界、回归三类全部通过，详见[谭灿英独立验收报告](acceptance-tancanying.md)与其14张现场截图。苏可负责材料与版本复核，未冒称在谭灿英电脑上执行现场验收。12项独立自动化测试、13项真实CLI检查、真实Pi界面验收分开记录。固定功能提交的六项课程构建/测试检查成功；历史37条TypeScript诊断及可选上游发布流程失败保留原始记录，不写成全部自动化成功。

## 固定与验收

```powershell
git fetch origin
git switch --detach <任务3公布的完整待验收SHA>
git rev-parse HEAD
```

谭同学在新的检出目录按 [RUNNING](RUNNING.md) 运行A1正常、A2边界、A3回归，记录原版与小组版实际结果、命令、运行版本和真实截图。检查原版使用同一个模型数据包，保持比较环境一致；原版不含恢复脚本时，从已合并版使用同一固定原包恢复数据，记录方法，不能把新扩展加载到原版后当原版对照。

验收记录提交 `acceptance-tancanying.md`，截图放 `evidence/tancanying/`。报告引用正式测试 PR #9；#8只作为前期历史。本人自动测试的12项与CLI的13项分开计，实际界面验收另计。失败项先回报修复，再以新的完整提交号重新验收。

验收通过后，由组长在需求 Issue 留下结论、固定提交链接及验收记录链接，将需求移到 Done 并关闭。不要在成员尚未验证时关闭需求。

## 教师仓库提交

实践07每人用自己的账号提交一次，填写本人的任务、PR、评审或验证记录完整链接。组长不能代替组员伪造本人账号贡献。

实践08由苏可在教师仓库创建 `实践课8：Pi Agent 小组功能验收 [第9组]`。正文包含小组仓库、需求、看板、关键PR、课程基线、固定交付SHA、运行说明和验证记录链接，并逐人写实际贡献。

可选加分汇报名额为5组，时间为第16周，每组建议10至15分钟。演示顺序为原版问题、相同输入的改版结果、边界与回归用例、协作记录。是否报名应按老师当时通知确认。
