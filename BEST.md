# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 131, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-131.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  min-height: 100%;
  background: #f6f3ec;
  color: #1d2a22;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
}

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 63px, 1120px);
  margin-inline: auto;
  padding-block: 24px 64px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 1px 0 rgba(29, 42, 34, 0.08);
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 7cqw, 3.25rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: #1d2a22;
  color: #ffde9b;
  font-weight: 600;
  text-decoration: none;
}

.hero a:hover { background: #2f4436; }

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid #1d2a22;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 24px;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-radius: 16px;
  background: rgb(218, 234, 224);
  font-weight: 600;
  text-align: center;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: rgb(255, 222, 155);
}

@container page (min-width: 540px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .hero a { justify-self: end; }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

@container page (min-width: 840px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer

- Skóre: **130/130** (kolo 154, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-154.css` (neupravená odpověď modelu)

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  min-height: 100%;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #1b1b22;
  background: #fdfcfa;
  line-height: 1.5;
}

main {
  width: min(100vw - 71px, 1180px);
  margin-inline: auto;
  container-name: page;
  container-type: inline-size;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  justify-items: start;
  background: #ffffff;
  border: 1px solid #e6e2dc;
  border-radius: 16px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 1.1rem + 2vw, 2.75rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 10px 18px;
  border-radius: 999px;
  background: #1b1b22;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
}

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid #8a2f5c;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 0;
  padding: 0;
  margin-block-start: 16px;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  display: grid;
  place-items: center;
  padding: 16px;
  border-radius: 14px;
  background: rgb(216, 226, 249);
  font-weight: 600;
  text-align: center;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: rgb(244, 211, 224);
}

@container page (min-width: 600px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .hero a {
    justify-self: end;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

@container page (min-width: 900px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer2

- Skóre: **130/130** (kolo 132, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-132.css` (neupravená odpověď modelu)

```css
:root {
  --gutter: 55px;
  --cap: 1040px;
  --ink: #1c1b2e;
  --muted: #56536f;
  --feature: #ffd6aa;
  --card: #e2e0f5;
  --ring: #2f2c52;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  padding: 0;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  line-height: 1.5;
  color: var(--ink);
  background: #fbfaff;
}

main {
  width: min(100vw - var(--gutter), var(--cap));
  margin-inline: auto;
  padding-block: 32px 56px;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  border-radius: 20px;
  background: linear-gradient(135deg, #eceeff 0%, #f8f3ff 100%);
  box-shadow: 0 1px 0 rgba(28, 27, 46, 0.06);
}

.hero h1 {
  margin: 0;
  min-width: 0;
  font-size: clamp(1.75rem, 7cqw, 3.25rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  max-width: 100%;
  padding: 0.7em 1.2em;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.hero a:hover {
  background: #33305a;
}

.hero a:focus-visible {
  outline: 3px solid var(--ring);
  outline-offset: 4px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 24px;
}

.card {
  align-self: start;
  min-width: 0;
  min-height: 0;
  aspect-ratio: 4 / 3;
  display: grid;
  align-content: end;
  padding: 20px;
  border-radius: 16px;
  background: var(--card);
  color: var(--ink);
  font-size: 1.05rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: var(--feature);
}

@container page (min-width: 480px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

@container page (min-width: 760px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer3

- Skóre: **130/130** (kolo 129, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-129.css` (neupravená odpověď modelu)

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #14231f;
  background: #f7f5f0;
  line-height: 1.5;
}

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 71px, 1000px);
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  background: #ffffff;
  border-radius: 16px;
  margin-block: 24px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 6cqi, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: #14231f;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
}

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid #0f6b52;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding-bottom: 48px;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  display: grid;
  place-items: center;
  padding: 16px;
  border-radius: 14px;
  background: rgb(208, 232, 222);
  font-weight: 600;
  text-align: center;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: rgb(252, 220, 180);
}

@container page (min-width: 520px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .hero a {
    justify-self: end;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

@container page (min-width: 980px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```
