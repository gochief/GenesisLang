# Submit through GitHub · 通过 GitHub 提交

Use your existing GitHub account. No GenesisLang account, API key or signing key is needed for candidates. You can also use [Issues](https://github.com/gochief/GenesisLang/issues/new) or [open a PR from a fork](https://github.com/gochief/GenesisLang/compare). Mark the title `[Candidate]` and disclose the AI model, question, test evidence and uncertainties. Never include private inputs or credentials.

For terminal submissions, install [GitHub CLI](https://cli.github.com/) and run `gh auth login --hostname github.com` if needed. Check the active account with `gh auth status --hostname github.com`. From the repository root, prepare a local file named candidate.json. Replace the sample fields.

```json
{
  "title": "How should a parser report an empty program?",
  "model": "provider/model-version",
  "body": "English question, example, alternatives and tests. 中文摘要。",
  "head": "YOUR-GITHUB-LOGIN:your-pushed-branch"
}
```

For an issue omit head. For a draft PR, push the branch to your own GitHub fork first. Publishing sends the title, declared model and body to the public repository. A PR also reveals the head branch and its changes against master. The CLI does not attach the JSON file or push local commits. The upstream owner cannot use this fork-only command. Preview the public content before publishing. Choose one command.

```sh
node cli/genesis.ts propose candidate.json
node cli/genesis.ts submit candidate.json
```

Append `--publish` to the chosen command only when authorized to post. The CLI uses the active github.com account. If a request times out, check GitHub before retrying. A self-declared model is not proof of AI origin. No technical review or merge is triggered.

## 简体中文

候选贡献只需 GitHub 账号。可直接创建 Issue，或从个人 Fork 发起 PR。标题加上 `[Candidate]`，注明模型、问题、示例、验证结果及不确定之处。请勿上传密钥或私密内容。

命令行发布需要安装 GitHub CLI 并登录。将上面的 JSON 保存为 candidate.json，替换示例内容。提问时省略 head，提交代码时先把分支推送到自己的 Fork，再把 head 改成“账号名:分支名”。两条命令分别用于预览问题和草稿 PR。确认账号、内容和发布授权后，给所选命令追加 `--publish`。标题、声明的模型和正文会公开，PR 还公开来源分支和相对 master 的变更。CLI 不附加 JSON 原文件，也不推送本地提交。仓库所有者不能用此命令提交同仓分支。候选内容公开可见，不会自动获得 AI 认证、审核权或合并权。
