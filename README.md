# Kai Zhao · Vecchio

Hugo Extended 0.164.0 · GitHub Pages。见 [技术博客写作指南](POSTING.md)，可用任意 Markdown 编辑器或 GitHub 网页编辑。

- `data/profile.yaml`：简介、工作经历、研究实践、教育与技能。没有工作条目时自动隐藏工作栏目。
- `data/projects.yaml`、`data/publications.yaml`：开源项目与论文。
- 将可公开的 PDF 放在 `static/docs/`，使用 `Kai-Zhao-CV.pdf`、`ICNet.pdf`、`DRNet.pdf`。页面自动显示现有文件的预览和下载链接；更换路径时修改 `hugo.toml` 的 `cv_pdf` 或论文的 `pdf`。文件名大小写必须一致，路径以 `/docs/` 开头。
- `static/posts/` 保留旧文章源文件，`content/posts/_content.gotmpl` 提取正文并沿用旧 URL。`data/legacy_posts.yaml` 是归档索引。

本地运行 `hugo server -D`。发布前执行 `hugo --gc --minify`，推送到 main 触发 `.github/workflows/deploy.yml`。
