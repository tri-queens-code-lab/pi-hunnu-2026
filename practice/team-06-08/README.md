# 第9组 Pi 会话 Markdown 导出项目

本项目对应实践06、07、08。功能为 `/export-md [文件名.md]`：本地导出当前分支的多轮用户与助手文本，方便交接及 Git 管理，不额外调用模型。

## 阅读入口

- [需求分析与三条验收条件](requirements.md)
- [三人分工和协作顺序](team-plan.md)
- [苏可的开发自测](developer-verification.md)
- [开发自测脚本](dev/verify-cli.mjs)
- [示例导出结果](evidence/developer/sample-export.md)
- [组长集成与提交检查](release.md)

## 当前交付状态

苏可的需求分析、功能代码、开发自测和离线源码构建已完成。胡嘉豪已提交独立测试准备分支，并完成[实现交叉评审](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6#pullrequestreview-6165545674)；苏可复跑其12项测试全部通过。实现的合并状态以 PR #6 为准。正式测试 PR、谭同学的运行文档与固定版本复验继续由各自负责人完成。

小组仓库为 public，以下需求、任务、实现分支与 PR 可供老师公开检查。实践07的成员贡献提交与实践08的最终验收仍待完成。

| 记录 | 负责人 | 链接与状态 |
| --- | --- | --- |
| 实践06需求 | 苏可 | [需求 Issue #1](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/1)，保持打开等待最终验收 |
| 需求与功能实现 | 苏可 | [任务 #2](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/2)，[实现 PR #6](https://github.com/tri-queens-code-lab/pi-hunnu-2026/pull/6)，已有组员实测与评审 |
| 集成与统一提交 | 苏可 | [任务 #3](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/3)，等待其他任务完成 |
| 独立测试与交叉评审 | HNNU-OD | [任务 #4](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/4)，准备提交 `34caf4a96a6e69f2bd1af89eab84f205181e7e5a`，正式测试 PR 待实现合并后提交 |
| 运行文档与新目录复验 | ttt587 | [任务 #5](https://github.com/tri-queens-code-lab/pi-hunnu-2026/issues/5)，已指派本人 |
| Organization Project Board | 苏可 | [public 协作看板](https://github.com/orgs/tri-queens-code-lab/projects/1)，需求及四条任务均已加入，小组组织成员可编辑 |

看板按 Todo → In Progress → In review → Done 排列，状态随实际工作更新；成员任务须交叉复核并合并后才进入 Done。

默认分支已统一为课堂源码 `main`，原 `course-main` 保留。完整交付版本需等实现、独立测试与文档合并后再固定。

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

仅运行本功能的自动化样例不需要模型账号：执行 `node practice/team-06-08/dev/verify-cli.mjs` 即可。完整安装步骤、新目录复验过程和截图由运行文档负责人独立补充到 `RUNNING.md`。
