# BEST.md – nejlepší CSS per preset

Měří `node grade.cjs --grade <soubor.css>` (skryté šířky, 130 testů; skóre se ručně neupravuje).
Pravidlo dle README: nejlepší skóre vyhrává, ne poslední kolo; při shodě skóre vyhrává novější kolo.
Pozor: CSS transfer presetu se gráduje s `CZEK_COURSE_TRANSFER=1`, transfer2 s `CZEK_COURSE_TRANSFER=2` a transfer3 s `CZEK_COURSE_TRANSFER=3` (jinak se měří proti jiné fixture).

## preset: normal

- Skóre: **130/130** (kolo 245, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-245.css` (neupravená odpověď modelu)

```css
main {
  container-type: inline-size;
  container-name: page;
  width: min(100vw - 63px, 1120px);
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
  margin: 0;
  padding: 0;
}

.card {
  min-width: 0;
  aspect-ratio: 4 / 3;
  background-color: rgb(218, 234, 224);
  overflow-wrap: anywhere;
}

.card.featured {
  background-color: rgb(255, 222, 155);
}

:focus-visible {
  outline: 3px solid #111827;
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

- Skóre: **130/130** (kolo 237, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-237.css` (neupravená odpověď modelu)

```css
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1c2030;background:#f7f8fc;line-height:1.5}main{container-type:inline-size;container-name:page;width:min(100vw - 71px,1180px);margin-inline:auto}.hero{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:12px;padding:24px;background:#eef1fb;border-radius:16px}.hero h1{font-size:clamp(1.6rem,4vw,2.4rem);line-height:1.1;letter-spacing:-.01em}.hero a{display:inline-block;justify-self:start;padding:10px 16px;border-radius:999px;background:#1c2030;color:#fff;text-decoration:none;font-weight:600}.hero a:hover{background:#343b57}.hero a:focus-visible{outline:3px solid #2f6df6;outline-offset:2px}.projects{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:16px;margin-top:24px}.card{aspect-ratio:4 / 3;min-width:0;padding:20px;border-radius:14px;background:rgb(216,226,249);display:flex;align-items:flex-end;font-weight:600;font-size:1.1rem;overflow-wrap:anywhere;word-break:break-word}.card.featured{background:rgb(244,211,224)}@container page (min-width:600px){.hero{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:48px}.projects{grid-template-columns:repeat(2,minmax(0,1fr))}}@container page (min-width:900px){.projects{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.card.featured{grid-column:span 2}}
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

- Skóre: **130/130** (kolo 246, 2026-12-14)
- Model: qwen4-35b-a3b-ud-iq4_xs, finish=stop, attempts=1, coaching=yes
- Zdroj: `submissions/round-246.css` (neupravená odpověď modelu)

```css
* { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }

main {
  width: min(100vw - 71px, 1000px);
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
  min-width: 0;
  overflow-wrap: anywhere;
}

.hero a {
  min-width: 0;
  overflow-wrap: anywhere;
}

.hero a:focus-visible {
  outline: 3px solid rgb(20, 60, 50);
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
  min-width: 0;
  min-height: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: rgb(208, 232, 222);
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
