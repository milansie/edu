import { gcd, lcm, add, sub, formatDecimal } from '../../../js/core/fraction.js';
import { makeItem, text, pick, randInt, levelOf } from '../fractions/helpers.js';
import { Rejected, mul, div, tenths, fmt, fmtStep } from '../../physics/units.js';
import { LEVELS } from './levels.js';
import { STORIES } from './stories.js';

const MAX_ATTEMPTS = 1000;
/** Podíl úloh zadaných slovně. */
const STORY_SHARE = 0.5;
/** Nejmenší základ (celek) úlohy. */
const MIN_BASE = 10;
const HUNDRED = { n: 100, d: 1 };

/** Jistá úloha (25 % ze 100), když se ani po `MAX_ATTEMPTS` pokusech nepodaří vygenerovat vhodné hodnoty. */
const FALLBACK = { base: { n: 100, d: 1 }, rate: { n: 25, d: 1 }, part: { n: 25, d: 1 }, result: null };

/** Která hodnota je hledaná odpověď: část, základ, procenta, výsledek po snížení / zvýšení. */
const ANSWER = { part: 'part', whole: 'base', rate: 'rate', decrease: 'result', increase: 'result' };

/** Zadání bez příběhu podle kategorie; `f` jsou formátovače jako v `stories.js`. */
const PLAIN = {
  part: (q, f) => `${f.pc(q.rate)} ${f.of(q.base)} = ?`,
  whole: (q, f) => `${f.pc(q.rate)} je ${f.num(q.part)}. Kolik je 100 %?`,
  rate: (q, f) => `Kolik % je ${f.num(q.part)} ${f.of(q.base)}?`,
  decrease: (q, f) => `${f.num(q.base)} sníženo o ${f.pc(q.rate)} = ?`,
  increase: (q, f) => `${f.num(q.base)} zvýšeno o ${f.pc(q.rate)} = ?`,
};

/**
 * Předložka „z“ / „ze“ s číslem `v`: „ze“ před čísly, jejichž slovní tvar začíná na s/š/z/ž (šest, sedm, šestnáct,
 * sedmnáct, šedesát, sedmdesát, sto, šest set, sedm set), jinak „z“. `capital` = s velkým písmenem na začátku věty.
 * Neceločíselná hodnota má vždy „z“.
 */
export function preposition(v, capital) {
  const n = v.d === 1 ? v.n : 0;
  const ze = [6, 7, 16, 17].includes(n) || (n >= 60 && n < 80) || (n >= 100 && n < 200) || (n >= 600 && n < 800);
  const word = capital ? (ze ? 'Ze' : 'Z') : (ze ? 'ze' : 'z');
  return `${word} ${fmt(v)}`;
}

/** Formátovače čísel pro zadání (výjimka `Rejected`, když hodnota nevyhovuje zápisu). */
const FORMAT = {
  num: (v) => fmt(v),
  pc: (v) => `${fmt(v)} %`,
  of: (v, capital = false) => preposition(v, capital),
  cnt(v, forms, accusative = false) {
    if (v.d !== 1) throw new Rejected('Počitatelný předmět musí být celé číslo.');
    const word = v.n === 1 ? forms[accusative ? 3 : 0] : v.n >= 2 && v.n <= 4 ? forms[1] : forms[2];
    return `${fmt(v)} ${word}`;
  },
};

/** Zápis procent pro postup („12,5 %“). */
const pcStep = (v) => `${fmtStep(v)} %`;

/** Kroky řešení přes 1 %; `q` = `{ base, part, rate, result }`. */
function stepsFor(kind, q) {
  const one = div(q.base, HUNDRED);
  const lines = [];
  if (kind === 'part') {
    lines.push(`1 % = ${fmtStep(q.base)} : 100 = ${fmtStep(one)}`);
    lines.push(`${pcStep(q.rate)} = ${fmtStep(one)} · ${fmtStep(q.rate)} = ${fmtStep(q.part)}`);
  } else if (kind === 'whole') {
    const onePercent = div(q.part, q.rate);
    lines.push(`1 % = ${fmtStep(q.part)} : ${fmtStep(q.rate)} = ${fmtStep(onePercent)}`);
    lines.push(`100 % = ${fmtStep(onePercent)} · 100 = ${fmtStep(q.base)}`);
  } else if (kind === 'rate') {
    const expanded = q.base.n === 100 ? '' : ` ${fmtStep(q.rate)}/100 =`;
    lines.push(`${fmtStep(q.part)}/${fmtStep(q.base)} =${expanded} ${pcStep(q.rate)}`);
  } else {
    const sign = kind === 'decrease' ? '−' : '+';
    const left = kind === 'decrease' ? sub(HUNDRED, q.rate) : add(HUNDRED, q.rate);
    lines.push(`100 % ${sign} ${pcStep(q.rate)} = ${pcStep(left)}`);
    lines.push(`1 % = ${fmtStep(q.base)} : 100 = ${fmtStep(one)}`);
    lines.push(`${pcStep(left)} = ${fmtStep(one)} · ${fmtStep(left)} = ${fmtStep(q.result)}`);
  }
  return lines;
}

/** Sestaví položku z hodnot `q` (`{ base, part, rate, result }`); `story` je slovní úloha nebo null. */
function describe(category, kind, q, story) {
  const sentence = story ? story.text(q, FORMAT) : PLAIN[kind](q, FORMAT);
  const expected = q[ANSWER[kind]];
  const shown = kind === 'rate' ? `${fmt(expected)} %` : fmt(expected);
  const item = makeItem(category, 'decimal', expected, [text(sentence)], [text(shown)], stepsFor(kind, q));
  return { ...item, kind, quantities: q, countable: story?.countable ?? false };
}

/** Nejmenší počet různých základů, které musí zbýt v rozsahu úrovně a příběhu, aby se procento smělo použít. */
const MIN_BASE_CHOICES = 3;

/**
 * Hodnoty úlohy sestavené odzadu: zvolí se procento podle úrovně a základ jako násobek nejmenšího čísla, pro které
 * je část (základ · procento / 100) přesně zapsatelná s nejvýš `decimals` desetinnými místy a 1 % základu má nejvýš
 * 1 desetinné místo (`baseStep`). Základ leží v rozsahu úrovně i příběhu (`story.min`–`story.max`, `story` může být null);
 * procenta, pro která by v něm zbyly méně než `MIN_BASE_CHOICES` základy, se nepoužijí (základ by se pořád opakoval).
 * Vrací `{ base, rate, part, result }` (zlomky); nevhodnou kombinaci zahodí výjimkou `Rejected`.
 */
export function pickQuantities(rng, params, kind, story) {
  const decimals = story?.countable ? 0 : params.decimals;
  const useExtra = params.extra.length > 0 && rng() < params.extraShare;
  let percents = useExtra ? params.extra : (kind === 'whole' && params.wholePercents) || params.percents;
  if (kind === 'increase') percents = percents.filter((p) => p <= params.maxIncrease);
  const baseMin = Math.max(MIN_BASE, story?.min ?? 0);
  const baseMax = Math.min(params.maxBase, story?.max ?? Infinity);
  const choices = percents.map((percent) => {
    const rate = tenths(Math.round(percent * 10));
    const ratio = div(rate, HUNDRED);
    const step = lcm(params.baseStep, ratio.d / gcd(ratio.d, 10 ** decimals));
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
 * pro úroveň `level`. Zhruba polovina zadání je slovní; u počitatelných předmětů jsou všechna čísla celá.
 */
export function generateProblem(category, kind, rng, level) {
  const params = levelOf(LEVELS, level);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const story = rng() < STORY_SHARE ? pick(rng, STORIES[kind]) : null;
    try {
      const q = pickQuantities(rng, params, kind, story);
      return describe(category, kind, q, story);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
    }
  }
  const fallback = { ...FALLBACK, result: kind === 'decrease' ? { n: 75, d: 1 } : { n: 125, d: 1 } };
  return describe(category, kind, fallback, null);
}
