# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů, transfer7 150 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `=2`, transfer3 s `=3`, transfer4 s `=4`, transfer5 s `=5`, transfer6 s `=6`, transfer7 s `=7`, transfer8 s `=8`, transfer9 s `=9`, transfer10 s `=10` a transfer11 s `=11` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 356, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-356.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

body { margin: 0; }

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 63px, 1120px);
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  align-items: center;
}

.hero h1 { margin: 0; }

.hero a {
  justify-self: start;
  color: inherit;
}

.hero a:focus-visible,
.card:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  background: rgb(218, 234, 224);
  overflow-wrap: anywhere;
  padding: 12px;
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

- Skóre: **130/130** (kolo 278, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-278.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 71px, 1180px);
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  background: rgb(216, 226, 249);
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow-wrap: anywhere;
}

.card.featured {
  background: rgb(244, 211, 224);
}

a:focus-visible,
.card:focus-visible {
  outline: 3px solid currentColor;
}

@container page (width >= 600px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container page (width >= 900px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer10

- Skóre: **130/130** (kolo 400, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-400.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }

main {
  width: min(100vw - 15px, 900px);
  max-width: 100%;
  margin: 0 auto;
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

.hero h1 { margin: 0; }

.hero a {
  color: inherit;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.hero a:focus-visible {
  outline: 3px solid rgb(247, 219, 232);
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
  background: rgb(215, 232, 238);
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
  padding: 12px;
}

.card.featured {
  background: rgb(247, 219, 232);
}

@container page (min-width: 600px) {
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

@container page (min-width: 860px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer11

- Skóre: **130/130** (kolo 410, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-410.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  font-family: "Inter", "Helvetica Neue", Arial, sans-serif;
  color: rgb(24, 26, 38);
  background: rgb(246, 247, 252);
}

main {
  width: min(100vw - 95px, 1010px);
  margin-inline: auto;
  container-name: page;
  container-type: inline-size;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  background: rgb(238, 240, 250);
  border-radius: 18px;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 1.1rem + 2vw, 2.5rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.hero a {
  align-self: center;
  justify-self: start;
  display: inline-block;
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  background: rgb(37, 99, 235);
  color: rgb(255, 255, 255);
  font-weight: 600;
  text-decoration: none;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.hero a:focus-visible,
a:focus-visible {
  outline: 3px solid rgb(37, 99, 235);
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 24px 0 0;
}

.card {
  min-width: 0;
  padding: 20px;
  aspect-ratio: 4 / 3;
  display: flex;
  align-items: flex-end;
  border-radius: 14px;
  background: rgb(226, 228, 244);
  font-size: 1.125rem;
  font-weight: 600;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card.featured {
  background: rgb(250, 216, 230);
}

@container page (min-width: 580px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container page (min-width: 920px) {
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

- Skóre: **130/130** (kolo 279, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-279.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f7f7fb;
}

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 55px, 1040px);
  margin-inline: auto;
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
  font-size: clamp(1.5rem, 4cqi, 2.5rem);
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  color: #1b1b3a;
  font-weight: 600;
  text-decoration: none;
  border-bottom: 2px solid currentColor;
}

.hero a:focus-visible {
  outline: 3px solid #1b1b3a;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  background: rgb(226, 224, 245);
  aspect-ratio: 4 / 3;
  padding: 16px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background: rgb(255, 214, 170);
}

@container page (min-width: 480px) {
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

@container page (min-width: 760px) {
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer3

- Skóre: **130/130** (kolo 307, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-307.css` (neupravená odpověď modelu)

```css
main{
  box-sizing:border-box;
  width:min(100vw - 71px, 1000px);
  margin-inline:auto;
  container-type:inline-size;
}
*,*::before,*::after{box-sizing:border-box;}

.hero{
  display:grid;
  grid-template-columns:repeat(1, minmax(0, 1fr));
  gap:12px;
  padding:24px;
}
.hero h1{margin:0;font-size:1.5rem;}
.hero a{justify-self:start;}
.hero a:focus-visible{outline:3px solid currentColor;outline-offset:2px;}

.projects{
  display:grid;
  grid-template-columns:repeat(1, minmax(0, 1fr));
  gap:16px;
  margin:0;
  padding:0;
}

.card{
  aspect-ratio:4 / 3;
  background:rgb(208, 232, 222);
  overflow-wrap:anywhere;
  min-width:0;
}
.card.featured{background:rgb(252, 220, 180);}

@container (min-width: 520px){
  .hero{
    grid-template-columns:repeat(2, minmax(0, 1fr));
    gap:24px;
    padding:48px;
  }
  .projects{
    grid-template-columns:repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 980px){
  .projects{
    grid-template-columns:repeat(3, minmax(0, 1fr));
    gap:24px;
  }
  .card.featured{grid-column:span 2;}
}
```

## preset: transfer4

- Skóre: **130/130** (kolo 283, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-283.css` (neupravená odpověď modelu)

```css
main {
  box-sizing: border-box;
  width: min(100vw - 71px, 1080px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.hero h1 {
  margin: 0;
}

.hero a {
  outline: 3px solid transparent;
}

.hero a:focus-visible {
  outline: 3px solid #1a4fd6;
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
  padding: 16px;
  background: rgb(225, 227, 244);
  overflow-wrap: anywhere;
}

.card.featured {
  background: rgb(248, 205, 219);
}

@container page (min-width: 700px) {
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

@container page (min-width: 780px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer5

- Skóre: **130/130** (kolo 379, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-379.css` (neupravená odpověď modelu)

```css
main{container-type:inline-size;width:min(100vw - 71px,800px);margin-inline:auto;display:block;box-sizing:border-box}

.hero{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:24px;box-sizing:border-box}
.projects{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}

.card{background:rgb(219, 230, 245);aspect-ratio:4/3;overflow-wrap:anywhere;min-width:0;box-sizing:border-box;padding:12px}
.card.featured{background:rgb(252, 216, 168)}

a:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.hero a:focus-visible{outline:3px solid currentColor}

@container (min-width: 770px){
  .hero{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:48px}
  .projects{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
}

@container (min-width: 782px){
  .projects{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
  .card.featured{grid-column:span 2}
}
```

## preset: transfer6

- Skóre: **130/130** (kolo 333, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-333.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}

main {
  width: min(100vw - 71px, 880px);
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
}

.hero a {
  color: inherit;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  background: rgb(223, 229, 246);
  padding: 16px;
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background: rgb(251, 213, 188);
}

a:focus-visible,
.card:focus-visible {
  outline: 3px solid currentColor;
}

@container page (min-width: 620px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}

@container page (min-width: 880px) {
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer7

- Skóre: **150/150** (kolo 364, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-364.css` (neupravená odpověď modelu)

```css
:root{--feature:rgb(250, 214, 165);--card:rgb(210, 228, 240);--hover:rgb(180, 214, 198);--active:rgb(255, 190, 140);}
body{margin:0;font-family:sans-serif;}
main{box-sizing:border-box;width:min(100vw - 56px, 1040px);margin-inline:auto;container-type:inline-size;}
.hero{display:grid;grid-template-columns:1fr;gap:12px;padding:24px;background:#eee;}
.hero h1{margin:0;font-size:2rem;}
.hero a:focus-visible{outline:3px solid currentColor;}
.projects{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;}
.card{background:var(--card);aspect-ratio:4/3;overflow-wrap:anywhere;padding:12px;box-sizing:border-box;}
.card.featured{background:var(--feature);}
.card:hover{background:var(--hover);}
.card:active{background:var(--active);}
@container (min-width:560px){
.hero{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:48px;}
.projects{grid-template-columns:repeat(2,minmax(0,1fr));}
}
@container (min-width:880px){
.projects{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;}
.card.featured{grid-column:span 2;}
}
```

## preset: transfer8

- Skóre: **130/130** (kolo 387, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-387.css` (neupravená odpověď modelu)

```css
main {
  --gutter: 79px;
  box-sizing: border-box;
  width: min(100vw - 79px, 940px);
  margin-inline: auto;
  container-name: page;
  container-type: inline-size;
}

html {
  overflow-x: hidden;
}

.hero {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 12px;
  padding: 24px;
  box-sizing: border-box;
}

.projects {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.card {
  box-sizing: border-box;
  min-width: 0;
  aspect-ratio: 4 / 3;
  padding: 20px;
  overflow: hidden;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: rgb(224, 231, 214);
  color: rgb(28, 32, 28);
}

.card.featured {
  background: rgb(249, 224, 176);
}

.hero a {
  color: rgb(28, 32, 28);
}

.hero a:focus-visible,
a:focus-visible {
  outline: 3px solid rgb(28, 32, 28);
  outline-offset: 3px;
}

@container page (min-width: 560px) {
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

@container page (min-width: 880px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer9

- Skóre: **130/130** (kolo 393, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-393.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  width: min(100vw - 87px, 1040px);
  margin-inline: auto;
}

body {
  margin: 0;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  background-color: rgb(212, 233, 228);
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background-color: rgb(251, 226, 182);
}

a:focus-visible {
  outline: 3px solid rgb(212, 233, 228);
  outline-offset: 2px;
}

@container (min-width: 640px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 920px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```
