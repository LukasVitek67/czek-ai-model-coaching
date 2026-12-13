# czek-ai model coaching

A reproducible CSS reconstruction exercise for comparing a model before feedback, after feedback, and on a fresh variant. Any model can participate. The grader runs locally in hidden Chromium and needs no provider account or model API key.

## Run

Requires Node.js 22 or newer and Electron. Install the pinned development dependency with `npm install`.

```text
npm test
node grade.cjs --evidence
node grade.cjs --grade submission.css
```

Ask the model for CSS for the `markup` in `grade.cjs`. Give it the public observations printed by `--evidence` and the two container thresholds shown by the fixture. Keep the target stylesheet and grading results out of the initial prompt. Grade the model's CSS without manual edits.

Set `CZEK_COURSE_TRANSFER=1` for the fresh variant. This changes the thresholds, the main width constraints, and the colour palette. Re-run the public evidence command before prompting a fresh model session.

## Scoring

Each of 10 held-out widths contributes 13 exact browser assertions for a total of 130. The assertions cover main width, hero track count, hero gap, hero padding, project track count, project gap, featured card width, other card width, aspect ratio, featured background, ordinary background, focus outline width, and document overflow. An empty answer or provider error is unavailable. Report it separately from a scored submission. The reference and separate reference reconstruction are verified by the same grader.

## Contribute a coaching result

1. Record the provider, requested model, reported model, date, and preset or inference settings. Compare the same reported model throughout one run.
2. Keep the baseline result. Group failed checks and identify a likely cause in the submitted stylesheet.
3. Give the model the failed categories, the discrepancy at public widths, and a concise corrective rule. Keep the strongest stylesheet when a revision regresses. Repeat and report all scored attempts.
4. Repeat on a fresh fixture. Keep the expected CSS and held-out widths out of the model prompt. If you saw the public source, describe the set as a reproducible fixture, not a secret benchmark.
5. Open a pull request with your prompt, unedited score sequence, and the correction that helped. Use synthetic fixtures and remove credentials, private prompts, personal data and provider response headers.

Coaching changes the instructions a model receives for a task. Generalization requires separate fixtures and model sessions.
