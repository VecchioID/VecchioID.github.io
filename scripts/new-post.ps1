param([string]$Slug)
$ErrorActionPreference = 'Stop'
if (!$Slug) { $Slug = Read-Host '文章网址（示例：my-topic）' }
if ($Slug -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$' -or $Slug -match '^(page|index|con|prn|aux|nul|com\d|lpt\d)$') { throw '请用小写英文字母、数字和短横线作为网址' }
$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root "content\posts\$Slug"
if ((Test-Path -LiteralPath $dir) -or (Test-Path -LiteralPath "$dir.md") -or (Test-Path -LiteralPath "$root\static\posts\$Slug")) { throw '该网址已有文章。' }
$title = Read-Host '文章标题'
if (!$title.Trim()) { $title = $Slug }
$category = Read-Host '分类（默认 AI Systems）'
if (!$category.Trim()) { $category = 'AI Systems' }
$tags = @((Read-Host '标签（逗号分隔）') -split '[,，]' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$body = (Get-Content "$root\archetypes\default.md" -Raw -Encoding UTF8 -ErrorAction Stop) -split '(?m)^---\r?$',3
$post = @"
---
title: $(ConvertTo-Json $title -Compress)
slug: $Slug
date: $(Get-Date -Format 'yyyy-MM-ddTHH:mm:sszzz')
draft: true
summary: ""
tags: $(ConvertTo-Json -InputObject $tags -Compress)
categories: [$(ConvertTo-Json $category -Compress)]
math: false
toc: true
---
$($body[2].TrimStart())
"@
New-Item -ItemType Directory -Force (Join-Path $dir 'images') | Out-Null
[IO.File]::WriteAllText((Join-Path $dir 'index.md'), $post, [Text.UTF8Encoding]::new($false))
Write-Host "草稿：$dir\index.md"
Write-Host "配图：$dir\images\"
Write-Host "图片示例：![说明](images/image.png)"
Write-Host "双击 preview.cmd 后打开 http://localhost:1313/posts/$Slug/"
