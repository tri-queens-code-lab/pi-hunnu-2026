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

苏可的需求分析、功能代码、开发自测和离线源码构建已完成。实现保持在 `feature/session-markdown-suke`，待另一组员实际评审后合并。胡嘉豪的测试、谭同学的运行文档与固定版本复验是独立任务，尚待本人完成。

需求 Issue、任务 Issue、Project、PR 的真实链接将在对应记录建立后补入本页。实践07的组员贡献与实践08的最终验收仍待完成，当前阶段为实现待评审。

## 开发者启动说明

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
