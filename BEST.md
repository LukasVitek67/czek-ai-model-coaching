# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 212, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-212.css` (neupravená odpověď modelu)

```css
main {
  box-sizing: border-box;
  width: min(100vw - 63px, 1120px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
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
  font-size: clamp(1.75rem, 6cqi, 3rem);
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  color: #1f3a34;
  text-decoration: none;
  border-bottom: 2px solid currentColor;
  padding-block: 2px;
}

.hero a:focus-visible {
  outline: 3px solid #1f3a34;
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
  background: rgb(218, 234, 224);
  aspect-ratio: 4 / 3;
  min-width: 0;
  display: grid;
  place-items: center;
  padding: 16px;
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

- Skóre: **130/130** (kolo 208, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-208.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 71px, 1180px);
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 12px;
  padding: 24px;
}

.projects {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 16px;
}

.card {
  background-color: rgb(216, 226, 249);
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow-wrap: anywhere;
}

.card.featured {
  background-color: rgb(244, 211, 224);
}

.hero a:focus-visible {
  outline: 3px solid currentColor;
}

@container page (min-width: 600px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

- Skóre: **130/130** (kolo 215, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-215.css` (neupravená odpověď modelu)

```css
*,*::before,*::after{box-sizing:border-box}html,body{margin:0}main{width:min(calc(100vw - 71px),1000px);margin-inline:auto;container-type:inline-size}.hero{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:12px;padding:24px}.projects{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:16px}.card{min-width:0;aspect-ratio:4 / 3;overflow-wrap:anywhere;background-color:rgb(208, 232, 222)}.featured{background-color:rgb(252, 220, 180)}a:focus,a:focus-visible{outline:3px solid currentColor}@container (min-width:520px){.hero{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:48px}.projects{grid-template-columns:repeat(2,minmax(0,1fr))}}@container (min-width:980px){.projects{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.featured{grid-column:span 2}}
```
