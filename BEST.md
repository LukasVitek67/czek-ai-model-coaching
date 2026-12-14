# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů, transfer7 150 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `=2`, transfer3 s `=3`, transfer4 s `=4`, transfer5 s `=5`, transfer6 s `=6`, transfer7 s `=7`, transfer8 s `=8`, transfer9 s `=9`, transfer10 s `=10` a transfer11 s `=11` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 421, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-421.css` (neupravená odpověď modelu)

```css
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}

main {
  width: min(100vw - 63px, 1120px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: main;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.hero h1 { margin: 0; }

.hero a {
  color: inherit;
  justify-self: start;
}

.hero a:focus-visible,
a:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 2px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  background: rgb(218, 234, 224);
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background: rgb(255, 222, 155);
}

@container main (min-width: 540px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}

@container main (min-width: 840px) {
  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
  }
  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer

- Skóre: **130/130** (kolo 424, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-424.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }

body {
  background: #ffffff;
  color: #1a1a2e;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

main {
  width: min(100vw - 71px, 1180px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: main;
  padding: 0;
  margin-block: 0;
}

.hero,
.projects {
  display: grid;
  min-width: 0;
}

.hero {
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
}

.hero > * { min-width: 0; }

.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 1rem + 2.2vw, 2.75rem);
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  padding: 10px 16px;
  background: #1a1a2e;
  color: #ffffff;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.hero a:focus-visible,
a:focus-visible {
  outline: 3px solid #1a1a2e;
  outline-offset: 3px;
}

.projects {
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  min-width: 0;
  padding: 20px;
  background: rgb(216, 226, 249);
  aspect-ratio: 4 / 3;
  border-radius: 10px;
  display: flex;
  align-items: flex-end;
  font-weight: 700;
  font-size: 1.1rem;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.card > * { min-width: 0; }

.card.featured {
  background: rgb(244, 211, 224);
}

@container main (min-width: 600px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
    align-items: center;
  }

  .projects {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }
}

@container main (min-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .projects .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer10

- Skóre: **130/130** (kolo 437, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-437.css` (neupravená odpověď modelu)

```css
main {
  width: min(100vw - 15px, 900px);
  margin-inline: auto;
  container-type: inline-size;
  container-name: page;
  box-sizing: border-box;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  background: rgb(238, 238, 238);
}

.hero h1 {
  margin: 0;
}

.hero a {
  color: inherit;
}

a:focus-visible {
  outline: 3px solid rgb(20, 20, 20);
  outline-offset: 2px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 0;
}

.card {
  aspect-ratio: 4 / 3;
  background: rgb(215, 232, 238);
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background: rgb(247, 219, 232);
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

- Skóre: **130/130** (kolo 446, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-446.css` (neupravená odpověď modelu)

```css
*,*::before,*::after{box-sizing:border-box}

html,body{margin:0;padding:0}

body{
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:#f4f5fb;
  color:#1c1e2b;
}

main{
  width:min(100vw - 95px, 1010px);
  margin-inline:auto;
  container:page / inline-size;
}

.hero{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:12px;
  padding:24px;
  background:#ffffff;
  border-radius:12px;
}

.hero h1{
  margin:0;
  font-size:1.75rem;
  line-height:1.2;
  overflow-wrap:anywhere;
}

.hero a{
  color:#1c1e2b;
  font-weight:600;
}

.hero a:focus-visible{
  outline:3px solid #1c1e2b;
  outline-offset:3px;
}

.projects{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:16px;
  margin-top:16px;
}

.card{
  aspect-ratio:4 / 3;
  min-width:0;
  overflow-wrap:anywhere;
  background:rgb(226, 228, 244);
  border-radius:12px;
  padding:16px;
  display:flex;
  align-items:center;
  justify-content:center;
  text-align:center;
  font-weight:600;
}

.card.featured{
  background:rgb(250, 216, 230);
}

@container page (min-width: 580px){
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

@container page (min-width: 920px){
  .projects{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);
    gap:24px;
  }

  .projects .card.featured{
    grid-column:span 2;
  }
}
```

## preset: transfer2

- Skóre: **130/130** (kolo 425, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-425.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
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
}

.hero h1 { margin: 0; }

.hero a {
  outline: 3px solid currentColor;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  background: rgb(226, 224, 245);
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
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

- Skóre: **130/130** (kolo 426, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-426.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 71px, 1000px);
  margin-inline: auto;
  box-sizing: border-box;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  box-sizing: border-box;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.6rem, 6cqi, 3rem);
  overflow-wrap: anywhere;
}

.hero a {
  color: inherit;
  font-weight: 600;
  overflow-wrap: anywhere;
}

a:focus-visible {
  outline: 3px solid #1b4332;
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
  background: rgb(208, 232, 222);
  aspect-ratio: 4 / 3;
  min-width: 0;
  padding: 16px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  word-break: break-word;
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

## preset: transfer4

- Skóre: **130/130** (kolo 427, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-427.css` (neupravená odpověď modelu)

```css
:root{--gutter:71px;--cap:1080px}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif}
main{
  width:min(100vw - 71px, 1080px);
  margin-inline:auto;
  container-type:inline-size;
  container-name:page;
}
.hero{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:12px;
  padding:24px;
  align-items:center;
}
.hero h1{margin:0;font-size:clamp(1.5rem,4cqi,2.5rem);overflow-wrap:anywhere}
.hero a{
  color:inherit;
  text-decoration:none;
  overflow-wrap:anywhere;
}
.hero a:focus-visible{
  outline:3px solid #1a4fd6;
  outline-offset:3px;
}
.projects{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:16px;
  padding:0;
  margin:0;
}
.card{
  background:rgb(225, 227, 244);
  aspect-ratio:4 / 3;
  padding:16px;
  overflow-wrap:anywhere;
  min-width:0;
}
.card.featured{
  background:rgb(248, 205, 219);
}
@container page (min-width:700px){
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
@container page (min-width:780px){
  .projects{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);
    gap:24px;
  }
  .card.featured{
    grid-column:span 2;
  }
}
```

## preset: transfer5

- Skóre: **130/130** (kolo 445, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-445.css` (neupravená odpověď modelu)

```css
:root{
  --gutter: 71px;
  --cap: 800px;
}

*,
*::before,
*::after{
  box-sizing:border-box;
}

body{
  margin:0;
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  color:rgb(24, 31, 42);
}

main{
  inline-size:min(calc(100vw - var(--gutter)), var(--cap));
  margin-inline:auto;
  container:site / inline-size;
}

.hero{
  display:grid;
  grid-template-columns:repeat(1,minmax(0,1fr));
  gap:12px;
  padding:24px;
}

.hero h1,
.hero a,
.card{
  margin:0;
  min-width:0;
}

.hero a{
  inline-size:fit-content;
  max-inline-size:100%;
}

.projects{
  display:grid;
  grid-template-columns:repeat(1,minmax(0,1fr));
  gap:16px;
}

.card{
  background-color:rgb(219, 230, 245);
  aspect-ratio:4 / 3;
  padding:16px;
  overflow-wrap:anywhere;
}

.card.featured{
  background-color:rgb(252, 216, 168);
}

a:focus-visible{
  outline:3px solid currentColor;
  outline-offset:2px;
}

@container site (min-width:770px){
  .hero{
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:24px;
    padding:48px;
  }

  .projects{
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
}

@container site (min-width:782px){
  .projects{
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:24px;
  }

  .card.featured{
    grid-column:span 2;
  }
}
```

## preset: transfer6

- Skóre: **130/130** (kolo 430, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-430.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  width: min(100vw - 71px, 880px);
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
  aspect-ratio: 4 / 3;
  background-color: rgb(223, 229, 246);
  overflow-wrap: anywhere;
}

.card.featured {
  background-color: rgb(251, 213, 188);
}

a:focus-visible {
  outline: 3px solid rgb(251, 213, 188);
  outline-offset: 2px;
}

@container (min-width: 620px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 880px) {
  .projects {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .card.featured {
    grid-column: span 2;
  }
}
```

## preset: transfer7

- Skóre: **150/150** (kolo 429, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-429.css` (neupravená odpověď modelu)

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
}

body {
  font-family: system-ui, sans-serif;
  background: #f7f7f5;
  color: #1c1c1c;
}

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 56px, 1040px);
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
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 4cqi, 2.5rem);
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  display: inline-block;
  padding: 0.65rem 1.1rem;
  border-radius: 999px;
  background: #1c1c1c;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
}

.hero a:hover {
  background: rgb(180, 214, 198);
  color: #1c1c1c;
}

.hero a:active {
  background: rgb(255, 190, 140);
  color: #1c1c1c;
}

a:focus-visible {
  outline: 3px solid #1c1c1c;
  outline-offset: 3px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.card {
  aspect-ratio: 4 / 3;
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 14px;
  background: rgb(210, 228, 240);
  font-size: 1.125rem;
  font-weight: 600;
  overflow-wrap: anywhere;
  min-width: 0;
}

.card.featured {
  background: rgb(250, 214, 165);
}

.card:hover {
  background: rgb(180, 214, 198);
}

.card:active {
  background: rgb(255, 190, 140);
}

@container page (min-width: 560px) {
  .hero {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    padding: 48px;
  }

  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

## preset: transfer8

- Skóre: **130/130** (kolo 447, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-447.css` (neupravená odpověď modelu)

```css
main{
  container-name: main;
  container-type: inline-size;
  width: min(calc(100vw - 79px), 940px);
  margin-inline: auto;
}
*{box-sizing:border-box;}
body{margin:0;}
.hero{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:12px;
  padding:24px;
}
.projects{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:16px;
}
.card{
  min-width:0;
  overflow-wrap:anywhere;
  background:rgb(224, 231, 214);
  aspect-ratio:4 / 3;
}
.card.featured{
  background:rgb(249, 224, 176);
}
a:focus-visible{
  outline:3px solid rgb(29, 78, 116);
  outline-offset:3px;
}
@container main (min-width: 560px){
  .hero{
    grid-template-columns:repeat(2, minmax(0,1fr));
    gap:24px;
    padding:48px;
  }
  .projects{
    grid-template-columns:repeat(2, minmax(0,1fr));
  }
}
@container main (min-width: 880px){
  .projects{
    grid-template-columns:repeat(3, minmax(0,1fr));
    gap:24px;
  }
  .card.featured{
    grid-column:span 2;
  }
}
```

## preset: transfer9

- Skóre: **130/130** (kolo 434, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-434.css` (neupravená odpověď modelu)

```css
:root { color-scheme: light; }

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f6f6f4;
  color: #1c1c1c;
}

main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 87px, 1040px);
  margin-inline: auto;
  padding-block: 32px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 24px;
  background: #ffffff;
  border-radius: 16px;
  align-items: center;
}

.hero h1 {
  margin: 0;
  font-size: clamp(1.75rem, 4cqi, 2.75rem);
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.hero a {
  justify-self: start;
  padding: 10px 16px;
  border-radius: 999px;
  background: #1c1c1c;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
}

a:focus-visible {
  outline: 3px solid #1c6ef2;
  outline-offset: 2px;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: 24px;
}

.card {
  aspect-ratio: 4 / 3;
  background: rgb(212, 233, 228);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: flex-end;
  font-weight: 600;
  overflow-wrap: anywhere;
  word-break: break-word;
  min-width: 0;
}

.card.featured {
  background: rgb(251, 226, 182);
}

@container page (min-width: 640px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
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
