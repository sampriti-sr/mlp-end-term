# MLP — END TERM – Topicwise

Standalone, zero-build-step interactive practice website for **Machine Learning Practice (MLP)** End Term revision.

## What's Inside
- **7 topics, 20 subtopics, 95 past exam questions** (`43 MCQ`, `23 MSQ`, `29 NAT`)
- Collapsible **Quick Theory Revision** notes for every subtopic
- **Submit → Feedback → Explain** flow with 4-part option-by-option explanations
- **8 questions flagged** for manual answer/documentation verification (shown after submission)
- Progress saved automatically in browser `localStorage`
- Light / dark mode toggle and mobile-responsive layout
- Zero dependencies — no Node, Python, or build step required

## Run Locally
Double-click `index.html` in your browser, or serve locally:
```bash
python3 -m http.server 8080
```
Open `http://127.0.0.1:8080`.

## Host on GitHub Pages (Free, ~1 Minute)
1. Create a new empty repository on GitHub (e.g. `mlp-end-term`).
2. Push this folder to GitHub:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit: END TERM - Topicwise practice site"
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
3. In GitHub: **Settings → Pages → Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and **`/ (root)`** → click **Save**.
4. Your site will be live at `https://<your-username>.github.io/<your-repo-name>/` in ~1 minute!

*(The included `.nojekyll` file ensures GitHub Pages serves everything directly as static files.)*
