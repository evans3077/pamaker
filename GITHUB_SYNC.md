# GitHub Sync & Push Guide — Savanna Estates

**Target Repository:** `evans3077/estates`  
**Project Status:** Phases 1–4 complete and verified (`PROJECT_PLAN.md`)

---

## Option A: Push via AI Studio GitHub Sync
1. Click the **GitHub** icon in the top AI Studio toolbar.
2. Review the changed files (including `PROJECT_PLAN.md`, `src/`, `favicon.ico`, and `GITHUB_SYNC.md`).
3. Enter a commit message such as:
   `Complete Savanna Estates multi-page build (Phases 1-4)`
4. Click **Push / Commit to GitHub**.

---

## Option B: Push via Local Git CLI
If you downloaded the project or are syncing inside your local `estates` clone:

```bash
# 1. Check current changes
git status

# 2. Stage all updates
git add .

# 3. Commit with a clear message
git commit -m "Complete Savanna Estates multi-page build (Phases 1-4)"

# 4. Pull any remote updates safely, then push
git pull --rebase origin main
git push origin main
```

---

## Pre-Push Checks
Run these before pushing to verify everything builds cleanly:

```bash
npm run lint
npm test
npm run build
```
