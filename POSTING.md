# 写技术博客

1. Windows 下双击 `scripts/new-post.cmd`，输入英文短网址（如 `my-topic`）、标题、分类和标签。其他系统可用 `hugo new content posts/my-topic.md` 并在文件头指定 `slug: my-topic`。
2. 用 VS Code 打开 `content/posts/my-topic.md`。在 `static/assets/posts/my-topic/` 放图片，正文写 `![示意图](/assets/posts/my-topic/image.png)`。代码块用三个反引号并标注语言。`math: true` 支持 `$...$`、`$$...$$`，`toc: false` 关闭目录。
3. 双击 `scripts/preview.cmd`，打开 http://localhost:1313/posts/ 。修改后保存即可刷新；Ctrl+C 结束服务。需要 Hugo Extended 0.164.0，放在 `.tools/hugo.exe` 或 PATH 中。也可以在根目录运行 `hugo server -D --navigateToChanged`。
4. 填写摘要，核对日期，将 `draft: true` 改为 `draft: false`，提交文章和图片并推送到 `main`。检查 GitHub Actions 的部署状态。公开仓库中的草稿源文件和 static 下的图片都不是私密资料。

不要把新文章放进 `static/posts/`，这里保存的是旧版 HTML 源文件。
