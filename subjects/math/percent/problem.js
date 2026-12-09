import { gcd, lcm, add, sub, formatDecimal } from '../../../js/core/fraction.js';
import { makeItem, text, pick, randInt, levelOf } from '../fractions/helpers.js';
import { Rejected, mul, div, tenths, fmt, fmtStep } from '../../physics/units.js';
import { LEVELS } from './levels.js';
import { STORIES } from './stories.js';

/**
 * Jednotka sazby: `base` = kolik jednotek je celek (100 % / 1000 ‰), `sign` = znak psaný za číslem,
 * `word` = slovo v otázce „Kolik …?“ (promile se neskloňuje), `wholeQuestion` = otázka holé úlohy na celek.
 */
export const PERCENT = { id: 'pct', base: 100, sign: '%', word: 'procent', wholeQuestion: 'Kolik je 100 %?' };
export const PERMILLE = { id: 'pm', base: 1000, sign: '‰', word: 'promile', wholeQuestion: 'Kolik je celek (1000 ‰)?' };

const MAX_ATTEMPTS = 1000;
/** Podíl úloh zadaných slovně. */
const STORY_SHARE = 0.5;
/** Nejmenší základ (celek) úlohy. */
const MIN_BASE = 10;

/** Parametry úrovní a příběhy, ze kterých generátor vybírá; výchozí jsou ty pro procenta. */
const DEFAULT_CONFIG = { levels: LEVELS, stories: STORIES };

/**
 * Jistá úloha (25 jednotek z celku, tedy 25 % ze 100 / 25 ‰ z 1000), když se ani po `MAX_ATTEMPTS` pokusech
 * nepodaří vygenerovat vhodné hodnoty.
 */
function fallbackFor(kind, unit) {
  const rate = { n: 25, d: 1 };
  const result = { n: unit.base + (kind === 'decrease' ? -25 : 25), d: 1 };
  return { base: { n: unit.base, d: 1 }, rate, part: rate, result };
}

/** Která hodnota je hledaná odpověď: část, základ, procenta, výsledek po snížení / zvýšení. */
const ANSWER = { part: 'part', whole: 'base', rate: 'rate', decrease: 'result', increase: 'result' };

/** Zadání bez příběhu podle kategorie; `f` jsou formátovače jako v `stories.js`. */
const PLAIN = {
  part: (q, f) => `${f.pc(q.rate)} ${f.of(q.base)} = ?`,
  whole: (q, f) => `${f.pc(q.rate)} je ${f.num(q.part)}. ${f.unit.wholeQuestion}`,
  rate: (q, f) => `Kolik ${f.unit.sign} je ${f.num(q.part)} ${f.of(q.base)}?`,
  decrease: (q, f) => `${f.num(q.base)} sníženo o ${f.pc(q.rate)} = ?`,
  increase: (q, f) => `${f.num(q.base)} zvýšeno o ${f.pc(q.rate)} = ?`,
};

/**
 * Předložka „z“ / „ze“ s číslem `v`: „ze“ před čísly, jejichž slovní tvar začíná na s/š/z/ž (šest, sedm, šestnáct,
 * sedmnáct, šedesát, sedmdesát, sto, šest set, sedm set, šest tisíc, sedm tisíc), jinak „z“. U tisíců rozhoduje
 * slovo před „tisíc“ (samotný „tisíc“ má „z“). `capital` = s velkým písmenem na začátku věty.
 * Neceločíselná hodnota má vždy „z“.
 */
export function preposition(v, capital) {
  const whole = v.d === 1 ? v.n : 0;
  const n = whole >= 2000 ? Math.floor(whole / 1000) : whole;
  const ze = [6, 7, 16, 17].includes(n) || (n >= 60 && n < 80) || (n >= 100 && n < 200) || (n >= 600 && n < 800);
  const word = capital ? (ze ? 'Ze' : 'Z') : (ze ? 'ze' : 'z');
  return `${word} ${fmt(v)}`;
}

/**
 * Formátovače čísel pro zadání jednotky `unit` (výjimka `Rejected`, když hodnota nevyhovuje zápisu);
 * `verb(v, [pro 1, pro 2–4, pro 5 a víc])` vybere tvar slova podle počtu `v` (shoda slovesa s počitatelným podmětem).
 */
export const formatFor = (unit) => ({
  unit,
  word: unit.word,
  num: (v) => fmt(v),
  pc: (v) => `${fmt(v)} ${unit.sign}`,
  of: (v, capital = false) => preposition(v, capital),
  verb(v, forms) {
    if (v.d !== 1) throw new Rejected('Shoda s počtem vyžaduje celé číslo.');
    return v.n === 1 ? forms[0] : v.n >= 2 && v.n <= 4 ? forms[1] : forms[2];
  },
  cnt(v, forms, accusative = false) {
    if (v.d !== 1) throw new Rejected('Počitatelný předmět musí být celé číslo.');
    const word = v.n === 1 ? forms[accusative ? 3 : 0] : v.n >= 2 && v.n <= 4 ? forms[1] : forms[2];
    return `${fmt(v)} ${word}`;
  },
});

/** Kroky řešení přes 1 % (1 ‰); `q` = `{ base, part, rate, result }`. */
function stepsFor(kind, q, unit) {
  const total = { n: unit.base, d: 1 };
  const pcStep = (v) => `${fmtStep(v)} ${unit.sign}`;
  const one = div(q.base, total);
  const lines = [];
  if (kind === 'part') {
    lines.push(`1 ${unit.sign} = ${fmtStep(q.base)} : ${unit.base} = ${fmtStep(one)}`);
    lines.push(`${pcStep(q.rate)} = ${fmtStep(one)} · ${fmtStep(q.rate)} = ${fmtStep(q.part)}`);
  } else if (kind === 'whole') {
    const onePercent = div(q.part, q.rate);
    lines.push(`1 ${unit.sign} = ${fmtStep(q.part)} : ${fmtStep(q.rate)} = ${fmtStep(onePercent)}`);
    lines.push(`${unit.base} ${unit.sign} = ${fmtStep(onePercent)} · ${unit.base} = ${fmtStep(q.base)}`);
  } else if (kind === 'rate') {
    const expanded = q.base.n === unit.base ? '' : ` ${fmtStep(q.rate)}/${unit.base} =`;
    lines.push(`${fmtStep(q.part)}/${fmtStep(q.base)} =${expanded} ${pcStep(q.rate)}`);
  } else {
    const sign = kind === 'decrease' ? '−' : '+';
    if (unit.id === PERMILLE.id) {
      lines.push(`1 ‰ = ${fmtStep(q.base)} : ${unit.base} = ${fmtStep(one)}`);
      lines.push(`${pcStep(q.rate)} = ${fmtStep(one)} · ${fmtStep(q.rate)} = ${fmtStep(q.part)}`);
      lines.push(`${fmtStep(q.base)} ${sign} ${fmtStep(q.part)} = ${fmtStep(q.result)}`);
      return lines;
    }
    const left = kind === 'decrease' ? sub(total, q.rate) : add(total, q.rate);
    lines.push(`${unit.base} ${unit.sign} ${sign} ${pcStep(q.rate)} = ${pcStep(left)}`);
    lines.push(`1 ${unit.sign} = ${fmtStep(q.base)} : ${unit.base} = ${fmtStep(one)}`);
    lines.push(`${pcStep(left)} = ${fmtStep(one)} · ${fmtStep(left)} = ${fmtStep(q.result)}`);
  }
  return lines;
}

/** Sestaví položku z hodnot `q` (`{ base, part, rate, result }`) v jednotce `unit`; `story` je slovní úloha nebo null. */
function describe(category, kind, q, story, unit) {
  const format = formatFor(unit);
  const sentence = story ? story.text(q, format) : PLAIN[kind](q, format);
  const expected = q[ANSWER[kind]];
  const shown = kind === 'rate' ? `${fmt(expected)} ${unit.sign}` : fmt(expected);
  const item = makeItem(category, 'decimal', expected, [text(sentence)], [text(shown)], stepsFor(kind, q, unit));
  return { ...item, kind, quantities: q, countable: story?.countable ?? false };
}

/** Nejmenší počet různých základů, které musí zbýt v rozsahu úrovně a příběhu, aby se procento smělo použít. */
const MIN_BASE_CHOICES = 3;

/**
 * Hodnoty úlohy sestavené odzadu: zvolí se sazba (v jednotce `unit`) podle úrovně a základ jako násobek nejmenšího
 * čísla, pro které je část (základ · sazba / `unit.base`) přesně zapsatelná s nejvýš `decimals` desetinnými místy
 * a 1 jednotka základu má nejvýš 1 desetinné místo (`baseStep`; `highRate` = `{ over, baseStep }` zvětšuje krok
 * u sazeb nad `over`). Základ leží v rozsahu úrovně i příběhu
 * (`story.min`–`story.max`, `story` může být null; `story.maxRate` omezuje sazbu shora); sazby, pro které by v něm
 * zbyly méně než `MIN_BASE_CHOICES` základy, se nepoužijí (základ by se pořád opakoval).
 * Vrací `{ base, rate, part, result }` (zlomky); nevhodnou kombinaci zahodí výjimkou `Rejected`.
 */
export function pickQuantities(rng, params, kind, story, unit = PERCENT) {
  const total = { n: unit.base, d: 1 };
  const decimals = story?.countable ? 0 : params.decimals;
  const useExtra = params.extra.length > 0 && rng() < params.extraShare;
  let percents = useExtra ? params.extra : (kind === 'whole' && params.wholePercents) || (kind === 'rate' && params.ratePercents) || params.percents;
  if (kind === 'increase') percents = percents.filter((p) => p <= params.maxIncrease);
  if (story?.maxRate) percents = percents.filter((p) => p <= story.maxRate);
  const baseMin = Math.max(MIN_BASE, story?.min ?? 0);
  const baseMax = Math.min(params.maxBase, story?.max ?? Infinity);
  const choices = percents.map((percent) => {
    const rate = tenths(Math.round(percent * 10));
    const ratio = div(rate, total);
    const baseStep = params.highRate && percent > params.highRate.over ? params.highRate.baseStep : params.baseStep;
    const step = lcm(baseStep, ratio.d / gcd(ratio.d, 10 ** decimals));
    const lo = Math.max(1, Math.ceil(baseMin / step));
    const hi = Math.floor(baseMax / step);
    return { rate, ratio, step, lo, hi };
  }).filter(({ lo, hi }) => hi - lo + 1 >= MIN_BASE_CHOICES);
  if (choices.length === 0) throw new Rejected('Základ se nevejde do rozsahu úrovně a příběhu.');
  const { rate, ratio, step, lo, hi } = pick(rng, choices);
  const base = { n: step * randInt(rng, lo, hi), d: 1 };
  const part = mul(base, ratio);
  const result = kind === 'decrease' ? sub(base, part) : add(base, part);
  return { base, rate, part, result };
}

/**
 * Vygeneruje úlohu kategorie `category` (`kind` = `'part'`, `'whole'`, `'rate'`, `'decrease'`, `'increase'`)
 * pro úroveň `level` v jednotce `unit` (výchozí procenta); `config` = `{ levels, stories }` dané jednotky.
 * Zhruba polovina zadání je slovní; u počitatelných předmětů jsou všechna čísla celá.
 */
export function generateProblem(category, kind, rng, level, unit = PERCENT, config = DEFAULT_CONFIG) {
  const params = levelOf(config.levels, level);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const story = rng() < STORY_SHARE ? pick(rng, config.stories[kind]) : null;
    try {
      const q = pickQuantities(rng, params, kind, story, unit);
      return describe(category, kind, q, story, unit);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
    }
  }
  return describe(category, kind, fallbackFor(kind, unit), null, unit);
}
