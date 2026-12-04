# 第9组 Pi 会话 Markdown 导出项目

本项目对应实践06、07、08。功能为 `/export-md [文件名.md]`：本地导出当前分支的多轮用户与助手文本，方便交接及 Git 管理，不额外调用模型。

## 阅读入口

- [需求分析与三条验收条件](requirements.md)
- [三人分工和协作顺序](team-plan.md)
- [新目录安装与运行说明](RUNNING.md)
- [胡嘉豪的独立测试报告](verification-hujiahao.md)
- [谭灿英的固定版本独立验收报告与14张现场截图](acceptance-tancanying.md)
- [演示顺序](DEMO.md)
- [苏可的开发自测](developer-verification.md)
- [开发自测脚本](dev/verify-cli.mjs)
- [示例导出结果](evidence/developer/sample-export.md)
- [组长集成与提交检查](release.md)

## 当前交付状态

实现 PR #6、运行文档 PR #7、正式独立测试 PR #9 均已交叉复核并合入 main。胡嘉豪评审实现，谭同学评审正式测试，苏可评审运行文档；各作者已回应。PR #8 是合入实现分支的前期测试记录，正式 main 交付以 #9 为准。

小组仓库和看板为 public。非主要实现者谭灿英已在新目录对完整固定提交 `9fc27e732326e261e522648055aa7d23c0e095ec` 完成正常、边界、回归三类真实 Pi 界面验收。苏可逐项核对报告和14张截图后批准并合并[验收 PR #10](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/10)。需求及四条任务均已完成、关闭，看板5项均为 Done。实践08已统一提交：[教师 Issue #547](https://github.com/hunnuOpenSourceSoftware2026/assignments/issues/547)。

| 记录 | 负责人 | 链接与状态 |
| --- | --- | --- |
| 实践06需求 | 苏可 | [需求 Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)，已记录固定版本与验收通过结论并关闭 |
| 需求与功能实现 | 苏可 | [任务 #2](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/2)，[实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6)，已有组员实测与评审 |
| 集成与统一提交 | 苏可 | [任务 #3](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/3)，固定版本、复核合并、课程统一提交均完成 |
| 独立测试与交叉评审 | HNNU-OD | [任务 #4](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/4)，[正式 PR #9](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/9) 已合并 |
| 运行文档与新目录复验 | ttt587 | [任务 #5](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/5)，文档 PR #7和验收 PR #10均已复核合并 |
| Organization Project Board | 苏可 | [public 协作看板](https://github.com/orgs/tri-queens-code-lab/projects/1)，需求及四条任务均已加入，小组组织成员可编辑 |

看板按 Todo → In Progress → In review → Done 排列，状态随实际工作更新；成员任务须交叉复核并合并后才进入 Done。

默认分支为课堂源码 `main`，原 `course-main` 保留。实现、独立测试与文档的集成合并点为 `847023d62259b669ea2c60d24c0dec7aa683f3fb`；受验功能提交为 `9fc27e732326e261e522648055aa7d23c0e095ec`；后续验收材料合并提交为 `e3c7ec1245c28d60a6e4f0299e86fc0c55244c4e`。最终材料和入口更新不改变已通过独立验收的功能版本。

三人实践07个人提交：[苏可 #539](https://github.com/hunnuOpenSourceSoftware2026/assignments/issues/539)、[胡嘉豪 #544](https://github.com/hunnuOpenSourceSoftware2026/assignments/issues/544)、[谭灿英 #546](https://github.com/hunnuOpenSourceSoftware2026/assignments/issues/546)。12项独立测试、13项CLI检查、真实Pi界面验收分别记录，不能合并冒算用例数。固定版本六项课程构建/测试检查成功；历史环境诊断与上游可选发布失败按原记录保留。

## 开发者启动说明

新检出源码先安装依赖，再恢复与课程 Pi 1.5.2 配套的固定模型数据并构建，避免实时目录删除旧模型导致类型检查与原有测试失效：

```powershell
npm ci --ignore-scripts
node practice/team-06-08/dev/restore-course-models.mjs
npm run build:offline
npm run check
```

恢复脚本下载[小组公开的构建数据](https://github.com/tri-queens-code-lab/pi-hunnu-2026/releases/tag/course-model-data-c3cc-v2)，校验固定 SHA-256 后仅提取模型 JSON；不执行下载内容。42个 provider 文件来自原课程环境的生成缓存，Together 使用官方1.5.2源包中的原文件，来源、校验值和历史失败见[开发验证](developer-verification.md)。CI 使用相同流程，保留所有检查和测试。

若本机 Node 下载遇到网络中断，可从上述公开页面下载 `course-model-data-c3cc-v2.tar.gz`，运行 `node practice/team-06-08/dev/restore-course-models.mjs "下载文件的完整路径"`，脚本仍会核验同一个 SHA-256；随后继续离线构建。

在已按实践03安装依赖并构建的课程源码根目录运行：

```powershell
node .\packages\coding-agent\dist\cli.js --offline --approve -e .\packages\coding-agent\examples\extensions\session-markdown.ts
```

在已有非敏感会话中输入：

```text
/export-md 交接记录.md
```

文件写入启动 Pi 的当前工作目录，同名文件不覆盖。没有文本时不会创建文件。不填参数则使用会话ID命名。需要带空格的文件名时输入 `/export-md "小组 交接.md"`。

仅运行本功能的自动化样例不需要模型账号：执行 `node practice/team-06-08/dev/verify-cli.mjs` 即可。完整安装步骤和新目录复验过程见 [RUNNING.md](RUNNING.md)。最终验收记录与真实截图由 ttt587 独立提交，不能用开发自测代替。
