# 安全策略

## 私下报告漏洞

请通过 GitHub 的 [Report a vulnerability](https://github.com/Yorlg/Duckfolio/security/advisories/new) 私下提交 Duckfolio 的安全问题。修复公开前，请勿在公开 Issue、讨论区或拉取请求中披露漏洞细节。

请注明受影响的版本或提交、部署方式（本地、Vercel 或 Cloudflare）、影响范围和最小复现步骤。使用测试数据，删除日志和截图中的管理员口令、访问令牌、API 密钥及个人内容。

如凭据已经泄露，请先在对应服务撤销并轮换凭据，再检查相关访问记录。仅从仓库删除文件不会使已泄露的凭据失效。

## 更新与部署

报告问题时请说明能否在最新发行版或 `main` 分支复现。自部署站点需自行同步修复并重新部署；升级时保留站点配置和个人内容，不要将 `.env.local` 提交到仓库。
