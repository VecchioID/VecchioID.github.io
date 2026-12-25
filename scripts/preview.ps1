$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$hugo = Join-Path $root '.tools\hugo.exe'
if (!(Test-Path $hugo)) { $hugo = (Get-Command hugo -ErrorAction SilentlyContinue).Source }
if (!$hugo) { throw '未找到 Hugo，请安装 Hugo Extended 0.164.0 或将 hugo.exe 放到 .tools 目录。' }
Write-Host '在浏览器打开 http://localhost:1313/posts/ ，按 Ctrl+C 结束。'
& $hugo server --source $root --bind 127.0.0.1 --buildDrafts --navigateToChanged --port 1313
exit $LASTEXITCODE
