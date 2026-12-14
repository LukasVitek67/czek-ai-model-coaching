// Staticka validace CSS odpovedi modelu pred gradovanim (iterace 21).
// Cíl: zachytit dva pozorovane modelove glitche, ktere grader az tak vyhodnoti, ale
// odpoved urcite nese správnou:
//   (a) useklý začátek CSS - text zacina uprostred rule (kolo 205: prvý blok je sada
//       dekorací a `}` se objeví drive, nez prvý `{`);
//   (b) container query cílená na kontejner samotný - `@container studio { main { ... } }`
//       (kolo 207): CQ rule plati jen pro POTOMKY kontejneru, stylování samotného
//       kontejneru uvnitř jeho query je no-op;
//   (c) neuzavřená/nerovnovážná závorka (kolo 348: `repeat(2, minmax(0, 1fr)` bez closing
//       `)` uvnitř @container bloku) - vyvážené `{}` ale nevyvážené `()`; taková deklarace
//       je neplatná a parser tím zabi následné rules (v kolo 348 to srazilo oba CQ bloky:
//       101/130, 29 layout chyb; doplněním jediného `)` 130/130).
//   (d) degenerovaná odpověď bez deklarčního bloku (kolo 442, t=1.8 stress: model vrátí
//       prostý text `@container style placeholders` místo CSS, 13/130) - `{}` i `()` jsou
//       sice vyvážené (prázdné), ale bez jediného `{` to není CSS; kontroly (a)-(c)
//       hledají poškozené CSS, ne absenci CSS, a tady prolétla.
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

  // (d) degenerovaná odpověď bez jediného deklarčního bloku (kolo 442: `@container style
  //     placeholders` - žádná rule, grader z toho dá odpad; vyvážené prázdné `{}`/`()`
  //     kontroly (a)-(c) ho nezachytily).
  if (firstOpen === -1) {
    errors.push('not CSS: response contains no declaration block `{...}` (degenerate/placeholder output)');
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
  // (c) rovnováha závorek: neuzavřené `(` v deklaraci (kolo 348: `repeat(2, minmax(0, 1fr)`
  //     bez closing `)` uvnitř CQ bloku) makes declaration invalid and parser pak zabi
  //     following rules - v kolo 348 to srazilo oba @container bloky (101/130).
  //     Strings odfiltrujeme, aby `content: ")("` v budoucnu neklamal.
  const noStrings = stripped.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  let parenDepth = 0;
  let parenUnderflow = false;
  for (const ch of noStrings) {
    if (ch === '(') parenDepth++;
    else if (ch === ')') {
      parenDepth--;
      if (parenDepth < 0) parenUnderflow = true;
    }
  }
  if (parenDepth !== 0 || parenUnderflow) {
    const why = parenUnderflow
      ? 'a closing ) appears before any opening ('
      : `${parenDepth} unclosed (`;
    errors.push(`unbalanced parentheses: ${why} - every declaration value must close all its ( ; an unclosed ( kills the rule and swallows following blocks`);
  }
  return errors;
}