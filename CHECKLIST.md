# Deployment checklist

1. Check the Markdown drafts, public PDFs, and `git status`. Never publish private information.
2. Run `./scripts/preflight.sh`, `hugo --gc --minify`, and `./scripts/verify_build.sh public` on Linux or in GitHub Actions.
3. Check the homepage, research, CV, projects, resources, blog filters, and older posts including DDPM and OpenMMLab.
4. Push to main. Check the Pages deployment in GitHub Actions (Pages source: GitHub Actions).