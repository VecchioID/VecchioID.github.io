# 写技术博客

文章使用标准 Markdown 和“一篇文章一个文件夹”的结构。你可以在 Windows、macOS、Linux、平板或手机上，用任何能编辑并提交 GitHub 文件的工具写作；不要求特定编辑器，也不要求运行仓库脚本。

## 新建文章

在仓库中新建：

    content/posts/my-topic/
    ├── index.md
    └── images/
        └── plot.png

在 index.md 开头填写文章信息：

    ---
    title: "文章标题"
    date: 2026-12-25
    draft: true
    summary: "一句话摘要"
    categories: [AI Systems]
    tags: [推理, 性能优化]
    math: false
    toc: true
    ---

正文用普通 Markdown。图片放在本篇文章的 images/ 目录，并用相对路径引用：

    ![实验曲线](images/plot.png)

相对路径随文章目录一起移动，在本地预览和 GitHub Pages 上都能解析。新文章配图不要放入 static/。

## 从浏览器或本地发布

- **GitHub 网页**：创建 `content/posts/my-topic/index.md`，然后把图片上传到同目录的 `images/`。检查内容后提交。
- **任意本地编辑器**：克隆仓库，编辑 Markdown 和图片，提交并推送到 `main`。
- **可选本地预览**：安装 Hugo Extended 0.164.0 后运行 `hugo server -D`。本地预览不是发布前提。

写完后把 `draft: true` 改为 `draft: false`。推送到 `main` 后，GitHub Actions 会自动部署。Windows 用户也可以把 `scripts/new-post.cmd` 当作创建模板的快捷方式；它不是必需步骤。旧版 `static/posts/` 存档继续保留。
