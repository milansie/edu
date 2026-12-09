import { text, makeItem, pick, levelOf } from '../fractions/helpers.js';
import { mul, div, tenths, fmt, fmtStep } from '../../physics/units.js';

const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/**
 * Hodnoty převodů podle úrovně 1–5: `percents` = procenta v desetinách (25 = 2,5 %), která se převádějí na promile,
 * `permilles` = celá promile, která se převádějí na procenta. Každé promile má v procentech nejvýš 1 desetinné místo,
 * každé procento (i desetinné) je celé číslo promile.
 */
const LEVELS = [
  { percents: range(100, 500, 100), permilles: range(100, 500, 100) },
  { percents: range(100, 1000, 100), permilles: range(100, 1000, 100) },
  { percents: range(10, 1000, 10), permilles: range(10, 1000, 10) },
  { percents: range(1, 99, 1).map((p) => p * 10), permilles: range(1, 999, 1).filter((p) => p % 10 !== 0) },
  { percents: range(1, 999, 1), permilles: range(1, 999, 1) },
];

const PERCENT_SIGN = '%';
const PERMILLE_SIGN = '‰';

/**
 * Převod procent na promile a zpět. Zadání „25 % = ? ‰“ (odpověď 250) nebo „35 ‰ = ? %“ (odpověď 3,5),
 * směr se losuje; hodnoty jsou přesné (1 % = 10 ‰), odpověď má nejvýš 1 desetinné místo.
 * Položka nese `direction` (`'toPermille'` / `'toPercent'`) a `quantities` = `{ source, result }` (zlomky).
 */
export function generateConvert(category, rng, level) {
  const params = levelOf(LEVELS, level);
  const toPermille = rng() < 0.5;
  const fromSign = toPermille ? PERCENT_SIGN : PERMILLE_SIGN;
  const toSign = toPermille ? PERMILLE_SIGN : PERCENT_SIGN;
  const source = toPermille ? tenths(pick(rng, params.percents)) : { n: pick(rng, params.permilles), d: 1 };
  const result = toPermille ? mul(source, { n: 10, d: 1 }) : div(source, { n: 10, d: 1 });
  const steps = toPermille
    ? ['1 % = 10 ‰', `${fmtStep(source)} % = ${fmtStep(source)} · 10 = ${fmtStep(result)} ‰`]
    : ['10 ‰ = 1 %', `${fmtStep(source)} ‰ = ${fmtStep(source)} : 10 = ${fmtStep(result)} %`];
  const item = makeItem(category, 'decimal', result, [text(`${fmt(source)} ${fromSign} = ? ${toSign}`)], [text(`${fmt(result)} ${toSign}`)], steps);
  return { ...item, kind: 'convert', direction: toPermille ? 'toPermille' : 'toPercent', quantities: { source, result }, countable: false };
}

export default {
  id: 'pm-convert',
  title: 'Převody % a ‰',
  task: 'Převeď',
  answerType: 'decimal',
  hint: {
    rule: '1 % = 10 ‰. Z procent na promile násob 10, z promile na procenta dělej : 10. Odpověď piš jen číslem, bez znaku % a ‰.',
    example: [text('25 % = 250 ‰; 35 ‰ = 3,5 %')],
  },

  /** Převod v náhodném směru; úrovně 1–2 násobky 10 % / 100 ‰, 3 celá procenta, 4 promile nedělitelná 10, 5 i desetinná procenta. */
  generate(rng, level = 1) {
    return generateConvert(this.id, rng, level);
  },
};
