# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 91, 2026-12-13)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=no
- Zdroj: `submissions/round-91.css` (neupravená odpověď modelu)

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
  padding: 24px;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #16241d;
  background: #f6f4ef;
  line-height: 1.5;
}

main {
  max-width: 1120px;
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  border-radius: 18px;
  background: #16241d;
  color: #fdfbf6;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 7cqi, 3.25rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  align-self: start;
  display: inline-block;
  padding: 12px 20px;
  border-radius: 999px;
  background: rgb(255, 222, 155);
  color: #16241d;
  font-weight: 600;
  text-decoration: none;
  outline: 3px solid transparent;
  outline-offset: 3px;
}

.hero a:hover {
  background: #fff;
}

.hero a:focus-visible {
  outline-color: #16241d;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 24px;
}

.card {
  display: grid;
  align-content: end;
  min-width: 0;
  aspect-ratio: 4 / 3;
  padding: 20px;
  border-radius: 14px;
  background: rgb(218, 234, 224);
  font-size: clamp(1rem, 3.4cqi, 1.5rem);
  font-weight: 600;
  overflow-wrap: anywhere;
  word-break: normal;
  hyphens: none;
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

  .hero a {
    justify-self: end;
    align-self: end;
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
