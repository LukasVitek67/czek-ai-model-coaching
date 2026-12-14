# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 181, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-181.css` (neupravená odpověď modelu)

```css
*, *::before, *::after { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }

body {
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  color: #16241f;
  background: #fbfaf7;
}

main {
  width: min(100vw - 63px, 1120px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: shell;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: start;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 6cqi, 3rem);
  line-height: 1.1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.hero a {
  color: #16241f;
  min-width: 0;
  overflow-wrap: anywhere;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 0;
  padding: 0;
  min-width: 0;
}

.card {
  background: rgb(218, 234, 224);
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
  padding: 16px;
  display: block;
}

.featured {
  background: rgb(255, 222, 155);
}

a:focus-visible,
.card:focus-visible {
  outline: 3px solid #16241f;
  outline-offset: 3px;
}

@container shell (min-width: 540px) {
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

@container shell (min-width: 840px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .featured {
    grid-column: span 2;
  }
}
```

## preset: transfer

- Skóre: **130/130** (kolo 167, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-167.css` (neupravená odpověď modelu)

```css
*, *::before, *::after { box-sizing: border-box; }

:root {
  --gutter: 71px;
  --cap: 1180px;
  --ink: #17181c;
  --feature-bg: rgb(244, 211, 224);
  --card-bg: rgb(216, 226, 249);
  --ring: #2b2f77;
}

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: #ffffff;
  color: var(--ink);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.5;
}

main {
  width: max(0px, min(100vw - var(--gutter), var(--cap)));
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
}

.hero h1 {
  margin: 0;
  font-size: 2rem;
  line-height: 1.15;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  max-width: 100%;
  padding: 12px 20px;
  border-radius: 999px;
  background: var(--feature-bg);
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.hero a:hover { background: #efc7d8; }

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid var(--ring);
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 0;
  padding: 0;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  padding: 24px;
  display: grid;
  align-content: end;
  border-radius: 14px;
  background: var(--card-bg);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.card.featured { background: var(--feature-bg); }

@container page (min-width: 600px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .hero a { justify-self: end; }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container page (min-width: 900px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured { grid-column: span 2; }
}
```

## preset: transfer2

- Skóre: **130/130** (kolo 184, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-184.css` (neupravená odpověď modelu)

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  overflow-x: hidden;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  color: #1f2430;
}

main {
  width: min(100vw - 55px, 1040px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 6cqi, 2.5rem);
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  color: inherit;
  font-weight: 600;
}

.hero a:focus,
.hero a:focus-visible {
  outline: 3px solid #1f2430;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding: 0;
  margin: 0;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  background: rgb(226, 224, 245);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.featured {
  background: rgb(255, 214, 170);
}

@container page (min-width: 480px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

  .featured {
    grid-column: span 2;
  }
}
```

## preset: transfer3

- Skóre: **130/130** (kolo 170, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-170.css` (neupravená odpověď modelu)

```css
*, *::before, *::after { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  padding: 0;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  color: #16241f;
  background: #fbfaf7;
}

main {
  container-name: page;
  container-type: inline-size;
  width: max(0px, min(100vw - 71px, 1000px));
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
  background: #eaf1ed;
  border-radius: 18px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.6rem, 7cqw, 2.75rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: #16241f;
  color: #fbfaf7;
  font-weight: 600;
  text-decoration: none;
}

.hero a:hover { background: #2c463c; }

.hero a:focus-visible {
  outline: 3px solid #16241f;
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
  border-radius: 14px;
  background: rgb(208, 232, 222);
  color: #16241f;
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
