# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 92, 2026-12-13)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-92.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  padding-inline: 24px;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: #fff;
  color: #1b1b1b;
}

main {
  container-type: inline-size;
  container-name: page;
  max-width: 1120px;
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 24px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 6cqi, 3rem);
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  color: inherit;
  text-decoration-thickness: 2px;
}

.hero a:focus-visible {
  outline: 3px solid #1b4d3e;
  outline-offset: 3px;
  border-radius: 2px;
}

.projects {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  min-width: 0;
  padding: 16px;
  display: flex;
  align-items: flex-end;
  background: rgb(218, 234, 224);
  border-radius: 8px;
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

- Skóre: **130/130** (kolo 5, 2026-12-13)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-5.css` (neupravená odpověď modelu)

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
  padding: 0 28px;
  background: #ffffff;
  color: #16161a;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
}

main {
  container-type: inline-size;
  container-name: page;
  max-width: 1180px;
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  background: #f7f7fb;
  border-radius: 12px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 4cqi, 3rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: #16161a;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
}

.hero a:hover {
  background: #2c2c35;
}

.hero a:focus-visible {
  outline: 3px solid #1f6feb;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 24px;
}

.card {
  display: flex;
  align-items: center;
  padding: 20px;
  aspect-ratio: 4 / 3;
  min-width: 0;
  border-radius: 12px;
  background: rgb(216, 226, 249);
  font-weight: 600;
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

- Skóre: **130/130** (kolo 94, 2026-12-13)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=no
- Zdroj: `submissions/round-94.css` (neupravená odpověď modelu)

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
  padding: 0 20px;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
  color: #1c1b2e;
  background: #ffffff;
}

main {
  max-width: 1040px;
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  border-radius: 16px;
  background: #f4f2fb;
  align-items: center;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 7cqi, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: #1c1b2e;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
}

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid #4b3fd0;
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
  padding: 20px;
  border-radius: 14px;
  background: rgb(226, 224, 245);
  font-weight: 600;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: rgb(255, 214, 170);
}

@container page (min-width: 480px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

- Skóre: **130/130** (kolo 104, 2026-12-13)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-104.css` (neupravená odpověď modelu)

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

:root {
  --ink: #16241f;
  --muted: #4c625a;
  --feature: rgb(252, 220, 180);
  --card: rgb(208, 232, 222);
  --accent: #0f5c4a;
  --gutter: 71px;
  --cap: 1000px;
}

html {
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-block-size: 100vh;
  background: #f6f3ee;
  color: var(--ink);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    Helvetica, Arial, sans-serif;
  line-height: 1.5;
}

main {
  inline-size: min(var(--cap), max(0px, 100vw - var(--gutter)));
  margin-inline: auto;
  padding-block: 32px 64px;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  border-radius: 20px;
  background: linear-gradient(135deg, #ffffff 0%, #eef4f1 100%);
  border: 1px solid rgba(22, 36, 31, 0.08);
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 1.2rem + 2.4cqw, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  align-self: center;
  inline-size: fit-content;
  max-inline-size: 100%;
  padding: 12px 20px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.hero a:hover {
  background: #0b4638;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-block-start: 24px;
  scroll-margin-block-start: 24px;
}

.card {
  display: flex;
  align-items: flex-end;
  min-inline-size: 0;
  aspect-ratio: 4 / 3;
  padding: 20px;
  border-radius: 16px;
  background: var(--card);
  color: var(--ink);
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: var(--feature);
}

a:focus,
a:focus-visible,
.card:focus,
.card:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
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
