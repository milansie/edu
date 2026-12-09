import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../../js/core/testutil.mjs';
import { equalsValue, formatDecimal, mul, add, sub } from '../../../js/core/fraction.js';
import { evaluate } from '../check.js';
import { decimalPlaces, Rejected } from '../../physics/units.js';
import { subject } from '../subject.js';
import { generateProblem, pickQuantities, preposition, formatFor, PERCENT, PERMILLE } from '../percent/problem.js';
import { LEVELS as PERCENT_LEVELS } from '../percent/levels.js';
import { STORIES as PERCENT_STORIES } from '../percent/stories.js';
import { categories } from './index.js';
import { generateConvert } from './convert.js';
import { LEVELS as PERMILLE_LEVELS } from './levels.js';
import { STORIES as PERMILLE_STORIES } from './stories.js';

const ITERATIONS = 300;
const LEVEL_NUMBERS = [1, 2, 3, 4, 5];
const KINDS = ['part', 'whole', 'rate', 'decrease', 'increase'];
const UNITS = [
  { unit: PERCENT, config: { levels: PERCENT_LEVELS, stories: PERCENT_STORIES } },
  { unit: PERMILLE, config: { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES } },
];
const mixedCategory = (id) => categories.find((c) => c.id === id);
const value = ({ n, d }) => n / d;

/** Zavolá `fn(item, level, unit, config)` pro položky všech úrovní, druhů úloh a obou jednotek. */
function forEachProblem(seed, fn) {
  for (const { unit, config } of UNITS) {
    for (const kind of KINDS) {
      for (const level of LEVEL_NUMBERS) {
        const rng = seeded(seed + level * 1000 + kind.length * 77);
        for (let i = 0; i < ITERATIONS; i++) fn(generateProblem(`t-${kind}`, kind, rng, level, unit, config), level, unit, config);
      }
    }
  }
}

test('kategorie: id s předponou pm-, typ odpovědi, postup a nápověda', () => {
  assert.deepEqual(categories.map((c) => c.id), ['pm-part', 'pm-whole', 'pm-rate', 'pm-decrease', 'pm-increase', 'pm-convert']);
  for (const cat of categories) {
    assert.ok(cat.hint.rule.length > 0 && cat.hint.example.length > 0 && cat.task.length > 0 && cat.title.length > 0);
    const rng = seeded(7);
    for (const level of LEVEL_NUMBERS) {
      for (let i = 0; i < ITERATIONS; i++) {
        const item = cat.generate(rng, level);
        assert.equal(item.category, cat.id);
        assert.equal(item.answerType, 'decimal');
        assert.ok(item.display.steps.length > 0);
        const prompt = item.display.prompt[0].v;
        assert.ok(!/undefined|NaN|null/.test(prompt), prompt);
      }
    }
  }
});

test('hodnoty: nejvýš 1 desetinné místo, 1 % / 1 ‰ základu taky, počitatelné předměty celé', () => {
  forEachProblem(10, (item, level, unit) => {
    const { base, rate, part, result } = item.quantities;
    for (const v of [base, rate, part, result, { n: base.n, d: base.d * unit.base }]) {
      assert.ok(v.n > 0);
      assert.ok(decimalPlaces(v) <= 1, `${item.id}: ${v.n}/${v.d}`);
    }
    if (level < 5 || item.countable) {
      for (const v of [base, part, result]) assert.equal(decimalPlaces(v), 0, item.id);
    }
    for (const step of item.display.steps) {
      for (const [, digits] of step.matchAll(/\d+,(\d+)/g)) assert.ok(digits.length <= 1, `${item.id}: ${step}`);
    }
    assert.ok(formatDecimal(item.expected).length <= 7);
  });
});

test('konzistence: část = základ · sazba / základ jednotky, výsledek, odpověď se vyhodnotí jako správná', () => {
  const answers = { part: 'part', whole: 'base', rate: 'rate', decrease: 'result', increase: 'result' };
  forEachProblem(20, (item, level, unit) => {
    const { base, rate, part, result } = item.quantities;
    assert.ok(equalsValue(part, mul(base, { n: rate.n, d: rate.d * unit.base })), item.id);
    if (item.kind === 'decrease') assert.ok(equalsValue(result, sub(base, part)), item.id);
    if (item.kind === 'increase') assert.ok(equalsValue(result, add(base, part)), item.id);
    assert.ok(equalsValue(item.expected, item.quantities[answers[item.kind]]), item.id);
    assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(item.expected) }).status, 'correct');
    assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(add(item.expected, { n: 1, d: 1 })) }).status, 'wrong');
  });
});

test('sazba patří do množiny úrovně, zvýšení nepřesáhne strop, snížení je pod celkem, základ je násobek kroku', () => {
  forEachProblem(30, (item, level, unit, config) => {
    const params = config.levels[level - 1];
    const p = value(item.quantities.rate);
    assert.ok(params.percents.includes(p) || params.extra.includes(p), `${item.id}: ${p}`);
    assert.ok(item.quantities.base.n <= params.maxBase);
    if (item.kind === 'increase') assert.ok(p <= params.maxIncrease);
    if (item.kind === 'decrease') assert.ok(p < unit.base);
  });
});

test('promile: úrovně 1–3 jen „hezké“ sazby, na 5 navíc 0,5 a 2,5 ‰, celek z „hezkých“ sazeb', () => {
  const extras = new Set();
  for (const kind of KINDS) {
    for (const level of LEVEL_NUMBERS) {
      const rng = seeded(level * 31 + kind.length);
      for (let i = 0; i < ITERATIONS; i++) {
        const q = generateProblem('t', kind, rng, level, PERMILLE, { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES }).quantities;
        const p = value(q.rate);
        if (level === 1) assert.ok([1, 5, 10, 50].includes(p), `${p}`);
        if (level === 2) assert.ok(p <= 10 || (p <= 100 && p % 10 === 0), `${p}`);
        if (level === 3) assert.ok(Number.isInteger(p) && p <= 100, `${p}`);
        if (level === 5 && PERMILLE_LEVELS[4].extra.includes(p)) extras.add(p);
        if (level < 5) assert.ok(Number.isInteger(p));
        if ((kind === 'whole' || kind === 'rate') && level >= 4) {
          assert.ok((p % 5 === 0 && p <= 100) || (level === 5 && PERMILLE_LEVELS[4].extra.includes(p)), `${kind}: ${p}`);
        }
      }
    }
  }
  assert.deepEqual([...extras].sort(), [0.5, 2.5]);
});

test('znaky a slova: ‰ jen v úlohách v promile, % jen v procentech, „promile“ se neskloňuje', () => {
  forEachProblem(40, (item, level, unit) => {
    const prompt = item.display.prompt[0].v;
    const other = unit === PERCENT ? '‰' : '%';
    assert.ok(!prompt.includes(other), prompt);
    assert.ok(!item.display.answer[0].v.includes(other), item.display.answer[0].v);
    for (const step of item.display.steps) assert.ok(!step.includes(other), step);
    if (item.kind === 'rate') {
      assert.ok(item.display.answer[0].v.endsWith(` ${unit.sign}`));
      if (/Kolik (procent|promile)/.test(prompt)) assert.ok(prompt.includes(`Kolik ${unit.word} `), prompt);
    } else {
      assert.ok(prompt.includes(` ${unit.sign}`), prompt);
    }
    assert.ok(!/promil[eíů]\w+|promilí/.test(prompt), prompt);
  });
});

test('mixed kategorie: obě jednotky se losují', () => {
  const seen = { '%': 0, '‰': 0 };
  const rng = seeded(99);
  for (let i = 0; i < 400; i++) {
    const prompt = mixedCategory('pm-part').generate(rng, 3).display.prompt[0].v;
    seen[prompt.includes('‰') ? '‰' : '%']++;
  }
  assert.ok(seen['%'] > 100 && seen['‰'] > 100);
});

test('příběhy v promile: základ leží v rozsahu příběhu i úrovně, sazba v maxRate', () => {
  let generated = 0;
  for (const [kind, list] of Object.entries(PERMILLE_STORIES)) {
    for (const story of list) {
      assert.ok(story.min <= story.max && story.min >= 1000);
      for (const level of LEVEL_NUMBERS) {
        const rng = seeded(level * 13);
        for (let i = 0; i < 200; i++) {
          let q;
          try {
            q = pickQuantities(rng, PERMILLE_LEVELS[level - 1], kind, story, PERMILLE);
          } catch (error) {
            if (error instanceof Rejected) continue;
            throw error;
          }
          generated++;
          assert.ok(q.base.n >= story.min && q.base.n <= story.max, `${kind}: ${q.base.n}`);
          assert.ok(q.base.n <= PERMILLE_LEVELS[level - 1].maxBase);
          assert.ok(value(q.rate) <= story.maxRate);
        }
      }
    }
  }
  assert.ok(generated > 0);
});

test('promile: snížení a zvýšení se počítají přes část, žádný krok nenásobí číslem od 1000', () => {
  const config = { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES };
  for (const kind of ['decrease', 'increase']) {
    for (const level of LEVEL_NUMBERS) {
      const rng = seeded(level * 53 + kind.length);
      for (let i = 0; i < ITERATIONS; i++) {
        const item = generateProblem('t', kind, rng, level, PERMILLE, config);
        const { base, part, result } = item.quantities;
        const steps = item.display.steps;
        assert.equal(steps.length, 3, item.id);
        assert.ok(steps[0].startsWith('1 ‰ = '), steps[0]);
        for (const step of steps) {
          for (const [, factor] of step.matchAll(/· (\d+)/g)) assert.ok(Number(factor) < 1000, step);
        }
        const sign = kind === 'decrease' ? '−' : '+';
        assert.equal(steps[2], `${formatDecimal(base)} ${sign} ${formatDecimal(part)} = ${formatDecimal(result)}`);
        assert.ok(equalsValue(result, kind === 'decrease' ? sub(base, part) : add(base, part)), item.id);
      }
    }
  }
});

test('celek: holá úloha se u promile ptá na celek (1000 ‰), u procent na 100 %', () => {
  const rng = seeded(61);
  let plain = 0;
  for (let i = 0; i < 2000; i++) {
    for (const { unit, config } of UNITS) {
      const prompt = generateProblem('t', 'whole', rng, 2, unit, config).display.prompt[0].v;
      if (!prompt.includes('Kolik je ')) continue;
      plain++;
      assert.ok(prompt.endsWith(unit === PERMILLE ? 'Kolik je celek (1000 ‰)?' : 'Kolik je 100 %?'), prompt);
    }
  }
  assert.ok(plain > 0);
});

test('každý příběh v promile se generuje na každé úrovni', () => {
  for (const [kind, list] of Object.entries(PERMILLE_STORIES)) {
    for (const story of list) {
      for (const level of LEVEL_NUMBERS) {
        const rng = seeded(level * 17);
        let ok = 0;
        for (let i = 0; i < 100; i++) {
          try {
            pickQuantities(rng, PERMILLE_LEVELS[level - 1], kind, story, PERMILLE);
            ok++;
          } catch (error) {
            if (!(error instanceof Rejected)) throw error;
          }
        }
        assert.ok(ok > 0, `${kind} L${level}: ${story.text.toString().slice(0, 60)}`);
      }
    }
  }
});

test('úroveň 4: žádný základ netvoří výrazný podíl úloh (obě jednotky)', () => {
  for (const { unit, config } of UNITS) {
    const counts = new Map();
    const rng = seeded(4242);
    const total = 6000;
    for (let i = 0; i < total; i++) {
      const base = generateProblem('t', KINDS[i % KINDS.length], rng, 4, unit, config).quantities.base.n;
      counts.set(base, (counts.get(base) ?? 0) + 1);
    }
    assert.ok(Math.max(...counts.values()) / total < 0.12, unit.id);
  }
});

test('předložka: „ze“ i před tisíci začínajícími na š/s, jinak „z“', () => {
  assert.equal(preposition({ n: 1000, d: 1 }, false), 'z 1000');
  assert.equal(preposition({ n: 1600, d: 1 }, false), 'z 1600');
  assert.equal(preposition({ n: 2000, d: 1 }, true), 'Z 2000');
  assert.equal(preposition({ n: 6000, d: 1 }, false), 'ze 6000');
  assert.equal(preposition({ n: 7500, d: 1 }, true), 'Ze 7500');
  assert.equal(preposition({ n: 8000, d: 1 }, false), 'z 8000');
  assert.equal(preposition({ n: 10000, d: 1 }, false), 'z 10000');
});

test('gramatika počitatelných předmětů: žádné „1 součástky“, ve 4. pádě „1 žáka“ se nepoužije', () => {
  const rng = seeded(5);
  for (const kind of KINDS) {
    for (const level of LEVEL_NUMBERS) {
      for (let i = 0; i < 2000; i++) {
        const prompt = generateProblem('t', kind, rng, level, PERMILLE, { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES }).display.prompt[0].v;
        assert.ok(!/(?<![\d,])1 vadná/u.test(prompt), prompt);
        assert.ok(!/(?<![\d,])1 (součástky|součástek|semínka|semínek|žáci|žáků|balíky|balíků)(?!\p{L})/u.test(prompt), prompt);
        assert.ok(!/(?<![\d,])[2-4] (součástek|semínek|žáků|balíků|cizinců)(?!\p{L})/u.test(prompt), prompt);
        assert.ok(!/(?<![\d,])(0|[5-9]|\d\d+) (součástka|součástky|semínko|semínka|žák|žáci|balík|balíky|cizinec|cizinci)(?!\p{L})/u.test(prompt), prompt);
      }
    }
  }
});

/** Očekávané tvary vět příběhů, ve kterých podmět nebo předmět závisí na počtu části (index příběhu → části 1, 3, 7). */
const EXPECTED_FORMS = {
  whole: {
    0: ['Kontrola vyřadila 1 vadnou součástku,', 'Kontrola vyřadila 3 vadné součástky,', 'Kontrola vyřadila 7 vadných součástek,'],
    1: ['Ve městě žije 1 cizinec,', 'Ve městě žijí 3 cizinci,', 'Ve městě žije 7 cizinců,'],
    3: ['Nevyklíčilo 1 semínko,', 'Nevyklíčila 3 semínka,', 'Nevyklíčilo 7 semínek,'],
    4: ['Chybí 1 žák,', 'Chybějí 3 žáci,', 'Chybí 7 žáků,'],
    5: ['Pošta našla 1 chybně adresovaný balík,', 'Pošta našla 3 chybně adresované balíky,', 'Pošta našla 7 chybně adresovaných balíků,'],
  },
  rate: {
    0: ['Vadná byla 1 součástka.', 'Vadné byly 3 součástky.', 'Vadných bylo 7 součástek.'],
    1: ['z toho 1 cizinec.', 'z toho 3 cizinci.', 'z toho 7 cizinců.'],
    3: ['Nevyklíčilo 1 semínko.', 'Nevyklíčila 3 semínka.', 'Nevyklíčilo 7 semínek.'],
    4: ['Chybí 1 žák.', 'Chybějí 3 žáci.', 'Chybí 7 žáků.'],
    5: ['z toho 1 chybně adresovaný balík.', 'z toho 3 chybně adresované balíky.', 'z toho 7 chybně adresovaných balíků.'],
  },
};

test('gramatika příběhů: tvar slovesa a podstatného jména pro část 1, 3 a 7', () => {
  const f = formatFor(PERMILLE);
  const quantities = (part) => ({ base: { n: 3000, d: 1 }, rate: { n: 5, d: 1 }, part: { n: part, d: 1 }, result: { n: 3000, d: 1 } });
  for (const [kind, list] of Object.entries(PERMILLE_STORIES)) {
    list.forEach((story, index) => {
      const texts = [1, 3, 7].map((part) => story.text(quantities(part), f));
      const dependsOnPart = story.countable && !(kind === 'part' || kind === 'decrease' || kind === 'increase');
      if (!dependsOnPart) return;
      const expected = EXPECTED_FORMS[kind]?.[index];
      assert.ok(expected, `chybí očekávané tvary: ${kind}[${index}] ${texts[0]}`);
      expected.forEach((fragment, i) => assert.ok(texts[i].includes(fragment), `${kind}[${index}]: ${texts[i]} neobsahuje „${fragment}“`));
    });
  }
  for (const kind of ['whole', 'rate']) {
    for (const index of Object.keys(EXPECTED_FORMS[kind])) {
      assert.ok(PERMILLE_STORIES[kind][index].countable, `${kind}[${index}]`);
    }
  }
});

test('promile: sazba nad 100 ‰ u části, snížení a zvýšení má základ násobek 1000 (1 ‰ vyjde celé)', () => {
  let high = 0;
  for (const kind of ['part', 'decrease', 'increase']) {
    for (const level of [4, 5]) {
      const rng = seeded(level * 211 + kind.length);
      for (let i = 0; i < 3000; i++) {
        const q = generateProblem('t', kind, rng, level, PERMILLE, { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES }).quantities;
        if (value(q.rate) <= 100) continue;
        high++;
        assert.equal(q.base.n % 1000, 0, `${q.base.n} při ${value(q.rate)} ‰`);
        assert.equal(decimalPlaces({ n: q.base.n, d: 1000 }), 0);
      }
    }
  }
  assert.ok(high > 0);
});

test('továrna (celek): při 1 vadné součástce věta souhlasí', () => {
  const rng = seeded(71);
  let single = 0;
  for (let i = 0; i < 20000; i++) {
    const prompt = generateProblem('t', 'whole', rng, 1 + (i % 3), PERMILLE, { levels: PERMILLE_LEVELS, stories: PERMILLE_STORIES }).display.prompt[0].v;
    if (/(?<![\d,])1 vadnou součástku/u.test(prompt)) {
      single++;
      assert.ok(prompt.startsWith('Kontrola vyřadila 1 vadnou součástku, což je'), prompt);
    }
  }
  assert.ok(single > 0);
});

test('převody: správný výsledek v obou směrech, hodnoty podle úrovně, nejvýš 1 desetinné místo', () => {
  const directions = new Set();
  for (const level of LEVEL_NUMBERS) {
    const rng = seeded(level * 3);
    for (let i = 0; i < 600; i++) {
      const item = generateConvert('pm-convert', rng, level);
      const { source, result } = item.quantities;
      directions.add(item.direction);
      assert.ok(decimalPlaces(source) <= 1 && decimalPlaces(result) <= 1, item.id);
      if (item.direction === 'toPermille') {
        assert.ok(equalsValue(result, mul(source, { n: 10, d: 1 })), item.id);
        assert.ok(item.display.prompt[0].v.endsWith('% = ? ‰'));
        assert.equal(decimalPlaces(result), 0);
      } else {
        assert.ok(equalsValue(source, mul(result, { n: 10, d: 1 })), item.id);
        assert.ok(item.display.prompt[0].v.endsWith('‰ = ? %'));
        assert.equal(decimalPlaces(source), 0);
      }
      const p = item.direction === 'toPermille' ? value(source) : value(result);
      const pm = item.direction === 'toPermille' ? value(result) : value(source);
      if (level <= 2) assert.ok(p % 10 === 0 && pm % 100 === 0, item.id);
      if (level === 3) assert.ok(Number.isInteger(p) && pm % 10 === 0, item.id);
      if (level === 4) assert.ok(Number.isInteger(p) || pm % 10 !== 0, item.id);
      if (level < 5 && item.direction === 'toPermille') assert.ok(Number.isInteger(p), item.id);
      assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(item.expected) }).status, 'correct');
      for (const step of item.display.steps) {
        for (const [, digits] of step.matchAll(/\d+,(\d+)/g)) assert.ok(digits.length <= 1, step);
      }
    }
  }
  assert.deepEqual([...directions].sort(), ['toPercent', 'toPermille']);
});

test('převody: úroveň 4 má promile nedělitelná 10 (desetinná procenta), úroveň 5 desetinná procenta na vstupu', () => {
  const rng = seeded(8);
  let decimalResult = 0;
  let decimalSource = 0;
  for (let i = 0; i < 600; i++) {
    const four = generateConvert('pm-convert', rng, 4);
    if (four.direction === 'toPercent') {
      assert.notEqual(four.quantities.source.n % 10, 0);
      assert.equal(decimalPlaces(four.quantities.result), 1);
      decimalResult++;
    }
    const five = generateConvert('pm-convert', rng, 5);
    if (five.direction === 'toPermille' && decimalPlaces(five.quantities.source) === 1) decimalSource++;
  }
  assert.ok(decimalResult > 0 && decimalSource > 0);
});

test('subject: téma Procenta a promile s unikátními id, generate a makeQuestion pro všechny úrovně', async () => {
  const loaded = await subject.loadCategories();
  const ids = loaded.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual((await subject.loadTopics()).map((t) => t.id), ['fractions', 'percent', 'percent-permille']);
  assert.ok(categories.every((c) => loaded.find((l) => l.id === c.id).topic === 'percent-permille'));
  const pmIds = categories.map((c) => c.id);
  for (const level of LEVEL_NUMBERS) {
    const items = subject.generate(pmIds, 40, { rng: seeded(level), level });
    assert.equal(items.length, 40);
    for (const item of items) {
      const question = subject.makeQuestion(item);
      assert.ok(question.prompt.length > 0 && question.task.length > 0);
    }
  }
  assert.ok(subject.hintFor('pm-convert') && subject.hintFor('pm-part'));
});
