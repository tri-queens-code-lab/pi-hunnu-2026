# 第9组 Markdown 导出集成与提交检查

苏可负责最终集成。必须在另一组员完成实际评审、各任务合并、非主要实现者完成固定版本复验之后，再向老师提交实践08的完成结论。

## 当前版本

- 课程基线：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- 实现分支：`feature/session-markdown-suke`
- 最终交付提交：等待实现、测试、文档合并后记录完整 SHA。
- 最终验收人：`ttt587`，需本人在新目录完成后署名。

## 集成前

- [x] 把现有课程分支 `main` 设为默认分支，保留 `course-main`。
- [x] 在 public 小组仓库创建实践06[需求 Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)，附需求文档链接。
- [x] 建立 [Organization public Board](https://github.com/orgs/tri-queens-code-lab/projects/1)，状态为 Todo、In Progress、In review、Done，小组组织成员可编辑。
- [x] 创建苏可开发 #2、苏可集成 #3、胡嘉豪测试 #4、谭同学文档验收 #5，各自指定 Assignee。
- [x] 将需求 #1 和全部任务 #2—#5 加入同一个 public 看板，按实际进度设置状态，未提前标记 Done。
- [x] 创建苏可[实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6) 到默认 `main`，附复现步骤、检查结果、需求和任务链接。
- [x] 胡嘉豪实际运行用例并在实现 PR 留下[输入、结果、意见](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)；苏可另复跑其12项测试通过。
- [x] 苏可已回应评审，公开构建修复与复验结果；实现合并及自动检查结果见 PR #6，集成时核对其实际状态。
- [ ] 胡嘉豪测试 PR 由谭同学复核，谭同学文档 PR 由苏可复核，各自合并后移到 Done。

## 固定与验收

```powershell
git switch main
git pull --ff-only
git rev-parse HEAD
```

把完整提交号填入此页。谭同学在新的检出目录按合并后的 RUNNING 文档运行A1、A2、A3，记录原版与小组版实际结果、命令、运行版本和真实截图。失败项先修复，再以新的提交号重新验收。

验收通过后，由组长在需求 Issue 留下结论、固定提交链接及验收记录链接，将需求移到 Done 并关闭。不要在成员尚未验证时关闭需求。

## 教师仓库提交

实践07每人用自己的账号提交一次，填写本人的任务、PR、评审或验证记录完整链接。组长不能代替组员伪造本人账号贡献。

实践08由苏可在教师仓库创建 `实践课8：Pi Agent 小组功能验收 [第9组]`。正文包含小组仓库、需求、看板、关键PR、课程基线、固定交付SHA、运行说明和验证记录链接，并逐人写实际贡献。

可选加分汇报名额为5组，时间为第16周，每组建议10至15分钟。演示顺序为原版问题、相同输入的改版结果、边界与回归用例、协作记录。是否报名应按老师当时通知确认。
