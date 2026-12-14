// Staticka validace CSS odpovedi modelu pred gradovanim (iterace 21).
// Cíl: zachytit dva pozorovane modelove glitche, ktere grader az tak vyhodnoti, ale
// odpoved urcite nese správnou:
//   (a) useklý začátek CSS - text zacina uprostred rule (kolo 205: prvý blok je sada
//       dekorací a `}` se objeví drive, nez prvý `{`);
//   (b) container query cílená na kontejner samotný - `@container studio { main { ... } }`
//       (kolo 207): CQ rule plati jen pro POTOMKY kontejneru, stylování samotného
//       kontejneru uvnitř jeho query je no-op.
// Zvrat: pole chyb (prázdné = OK). žÁDNÉ skóre nemění - validaci volá coach.mjs a pri
// chybe regenerate odpoved (max 1 retry), vysledek se zapise do round JSON.
const CONTAINER_TAG = 'main'; // kontejner je `<main>` dle markupu fixture (grade.cjs).

export function validateCss(css) {
  const errors = [];
  const text = (css || '').trim();
  if (!text) return ['empty CSS'];

  // Strip comments, aby `{};` v komentari neklamaly.
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '');

  // (a) useklý začátek: první rule musi mit selektor, ne deklarace.
  const firstOpen = stripped.indexOf('{');
  const firstClose = stripped.indexOf('}');
  if (firstClose !== -1 && (firstOpen === -1 || firstClose < firstOpen)) {
    errors.push('truncated start: closing brace before the first opening brace (CSS begins mid-rule)');
  } else if (firstOpen !== -1 && stripped.slice(0, firstOpen).includes(';')) {
    errors.push('truncated start: declarations appear before the first selector');
  }

  // (b) @container block, jehož selector je kontejner samotny.
  const cqRe = /@container[^{]*\{/g;
  let m;
  while ((m = cqRe.exec(stripped))) {
    let i = m.index + m[0].length;
    let depth = 1;
    const start = i;
    while (i < stripped.length && depth > 0) {
      const ch = stripped[i];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      i++;
    }
    const body = stripped.slice(start, i - 1);
    const selRe = /([^{}]+)\{/g;
    let s;
    while ((s = selRe.exec(body))) {
      const sel = s[1].trim();
      if (sel === CONTAINER_TAG) {
        errors.push(`container query styles the container itself: \`@container ... { ${sel} {...} }\` never matches (queries apply to descendants only)`);
      }
    }
  }
  return errors;
}