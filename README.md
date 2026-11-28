# UX Sherlock

A free web game where designers investigate live, broken apps, use real UX evidence to find what is wrong, fix it, and prove the fix with a simulated test, learning UX laws by doing them.

**Don't memorise UX. Prove it.**

## What's in it

- **Landing page** with a playable case: tap what's broken on a real checkout.
- **5 cases** (Rookie and Detective ranks), each a working mini app with a hidden problem:
  Scene → Evidence (heatmap, funnel, quotes) → Culprit → Fix → A/B test → Case report.
- **Sherlock hints** in 3 small steps (nudge, clue, strong clue). Never the full answer.
- **Clue cards**: tap any underlined word for a plain-English definition.
- **15 UX laws** in plain words, each with a quick check question.
- **Quick round**: 5 questions in about 2 minutes.
- **Casebook**: points, ranks, streaks, law mastery. Saved in the browser (no accounts yet).

All data inside cases is simulated and labelled.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

Stack: Vite, React, TypeScript, React Router, Framer Motion, Lucide icons. Hosted on Vercel (`vercel.json` handles SPA routing).

## Add a case

1. Build the app screen in `src/scenes/` (mark tappable parts with `data-el="id"`, apply fixes from the `fixes` prop).
2. Add the case to `src/data/cases.ts`: mystery, task, elements, culprit, law options, evidence, fixes with effects, and 3 hints per step.
