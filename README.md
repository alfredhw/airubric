# airubric

An interactive rubric for evaluating AI tools used in academic research and instruction.

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run preview    # preview the production build locally
```

## Deployment

The GitHub Actions workflow at `.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`.

To enable it:
1. Push this repo to GitHub.
2. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` — the workflow will build and deploy automatically.

The site will be served at `https://<username>.github.io/airubric/`. The base path `/airubric/` is already configured in `vite.config.js`; change it there if the repo is renamed.

## Structure

```
src/
  main.jsx, App.jsx, index.css
  data/rubric.js        # Static rubric content (layers, questions, scenarios, etc.)
  scoring.js            # Pure scoring math with weight multipliers
  storage.js            # localStorage persistence
  exporters.js          # JSON + Markdown export
  share.js              # Share links: evaluation packed into the URL fragment (#eval=…)
  components/
    primitives.jsx      # Shared UI primitives (Card, Pill, ScoreBar, etc.)
  panels/
    FrameworkPanel.jsx
    ScenariosPanel.jsx
    EvaluatorPanel.jsx  # Main rubric with weights, notes, export
    ComparePanel.jsx
    BigPicturePanel.jsx
```

## Weight system

Each scenario defines:
- `priorities`: layers whose questions get the **priority-layer multiplier** (default 1.5×).
- `keyQuestions`: specific question IDs that get the **key-question multiplier** (default 2×).

Multipliers stack — a key question in a priority layer is effectively 3× base weight. Multipliers are tunable via sliders on the Evaluate tab; set Scenario to "None" for a flat, unweighted rubric.
# airubric
# airubric
# airubric
