# Kai Zhao · Vecchio

个人主页使用 Hugo Extended 0.164.0 构建并部署到 GitHub Pages，展示研究成果、工程项目、博士阶段教育背景、技术能力与文章。

## 内容维护

- `data/profile.yaml`：简介、工作经历、研究实践、博士阶段教育与技能。
- `data/projects.yaml`：开源项目卡片。
- `data/publications.yaml`：论文、预印本、DOI、代码和 PDF 路径。
- `content/posts/`：技术文章。每篇文章用一个文件夹，图片放在同级 `images/` 目录；完整步骤见 [POSTING.md](POSTING.md)。可使用 GitHub 网页编辑、手机或任意 Markdown 编辑器。
- `static/docs/papers/`：已归档的论文 PDF。履历 PDF 上传到 `static/docs/` 后，按 `hugo.toml` 中的 `cv_pdf` 路径展示。
- `static/posts/` 与 `data/legacy_posts.yaml`：保留旧博客内容及原有链接，由 Hugo 适配器生成页面。

## 本地预览

```sh
hugo server -D
```

推送到 `main` 后，GitHub Actions 自动构建并发布。