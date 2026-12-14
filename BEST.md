# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 263, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-263.css` (neupravená odpověď modelu)

```css
main{
  box-sizing:border-box;
  width:min(100vw - 63px, 1120px);
  margin-inline:auto;
  container-type:inline-size;
  container-name:page;
}
*{box-sizing:border-box}
.hero{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:12px;
  padding:24px;
}
.hero h1{margin:0;font-size:2rem}
.hero a{color:inherit}
.projects{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:16px;
}
.card{
  background:rgb(218, 234, 224);
  aspect-ratio:4 / 3;
  min-width:0;
  overflow-wrap:anywhere;
}
.card.featured{background:rgb(255, 222, 155)}
a:focus-visible,
.card:focus-visible{
  outline:3px solid currentColor;
  outline-offset:2px;
}
@container page (min-width: 540px){
  .hero{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);
    gap:24px;
    padding:48px;
  }
  .projects{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);
    gap:16px;
  }
}
@container page (min-width: 840px){
  .projects{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);
    gap:24px;
  }
  .card.featured{grid-column:span 2}
}
```

## preset: transfer

- Skóre: **130/130** (kolo 264, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-264.css` (neupravená odpověď modelu)

```css
:root {
  --gutter: 71px;
  --cap: 1180px;
  --card: rgb(216, 226, 249);
  --feature: rgb(244, 211, 224);
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}

main {
  width: min(100vw - 71px, 1180px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.hero h1 {
  margin: 0;
  font-size: 2rem;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  padding: 10px 16px;
  background: var(--feature);
  color: #1a1a1a;
  text-decoration: none;
  border-radius: 6px;
}

.hero a:focus-visible {
  outline: 3px solid #1a1a1a;
  outline-offset: 2px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding: 0;
  margin: 0;
}

.card {
  aspect-ratio: 4 / 3;
  background: var(--card);
  padding: 16px;
  border-radius: 8px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.card.featured {
  background: var(--feature);
}

@container page (min-width: 600px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }
}

@container page (min-width: 900px) {
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer2

- Skóre: **130/130** (kolo 252, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-252.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }
body { margin: 0; }
main {
  container-type: inline-size;
  width: min(100vw - 55px, 1040px);
  margin-inline: auto;
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}
.hero h1 { margin: 0; }
.hero a {
  outline: 3px solid rgb(255, 214, 170);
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
  overflow: hidden;
  background: rgb(226, 224, 245);
}
.featured {
  background: rgb(255, 214, 170);
}
@container (min-width: 480px) {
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
@container (min-width: 760px) {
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

- Skóre: **130/130** (kolo 262, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-262.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html, body { margin: 0; }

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
}

.hero h1 {
  margin: 0;
  font-size: 2rem;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  padding: 10px 18px;
  border-radius: 999px;
  background: rgb(252, 220, 180);
  color: rgb(20, 20, 20);
  text-decoration: none;
}

.hero a:focus-visible {
  outline: 3px solid rgb(20, 20, 20);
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
  aspect-ratio: 4 / 3;
  background: rgb(208, 232, 222);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  overflow: hidden;
  overflow-wrap: anywhere;
  word-break: break-word;
  min-width: 0;
}

.card.featured {
  background: rgb(252, 220, 180);
}

@container page (min-width: 520px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }
}

@container page (min-width: 980px) {
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```
