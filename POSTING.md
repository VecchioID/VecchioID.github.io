# 写技术博客

双击 `scripts/new-post.cmd`，输入短网址、标题、分类和标签。脚本会创建一篇文章及专属配图目录：

    content/posts/my-topic/
    ├── index.md
    └── images/
        └── plot.png

将文章图片放进该文章的 `images/` 目录，正文用相对路径引用：

    ![实验曲线](images/plot.png)

也可以使用 Hugo 图片 shortcode：`{{< figure src="images/plot.png" title="实验曲线" >}}`。文章和配图放在同一目录，提交整个目录即可。旧版 `static/posts/` 存档继续保留，不用搬动。

运行 `scripts/preview.cmd` 本地预览；确认后把 `draft: true` 改为 `draft: false` 再推送。公式可在 front matter 中设 `math: true`，目录由 `toc: true` 控制。
