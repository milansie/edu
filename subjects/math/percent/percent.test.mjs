import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../../js/core/testutil.mjs';
import { equalsValue, formatDecimal, mul, add, sub } from '../../../js/core/fraction.js';
import { evaluate } from '../check.js';
import { decimalPlaces, Rejected } from '../../physics/units.js';
import { subject } from '../subject.js';
import { categories } from './index.js';
import { LEVELS } from './levels.js';
import { STORIES } from './stories.js';
import { preposition, pickQuantities } from './problem.js';

const ITERATIONS = 300;
const LEVEL_NUMBERS = [1, 2, 3, 4, 5];
const category = (id) => categories.find((c) => c.id === id);

/** Zavolá `fn(item, level)` pro položky všech úrovní 1–5 kategorie `id`. */
function forEachItem(id, seed, fn) {
  for (const level of LEVEL_NUMBERS) {
    const rng = seeded(seed + level * 1000);
    const cat = category(id);
    for (let i = 0; i < ITERATIONS; i++) fn(cat.generate(rng, level), level);
  }
}

const percentValue = ({ n, d }) => n / d;

test('kategorie: id s předponou pct-, typ odpovědi, postup a nápověda', () => {
  assert.deepEqual(categories.map((c) => c.id), ['pct-part', 'pct-whole', 'pct-rate', 'pct-decrease', 'pct-increase']);
  for (const cat of categories) {
    forEachItem(cat.id, 10, (item) => {
      assert.equal(item.category, cat.id);
      assert.equal(item.answerType, 'decimal');
      assert.ok(item.display.steps.length > 0);
      assert.ok(item.display.prompt.length > 0 && item.display.answer.length > 0);
      assert.ok(cat.hint.rule.length > 0 && cat.hint.example.length > 0 && cat.task.length > 0);
      const prompt = item.display.prompt[0].v;
      assert.ok(!/undefined|NaN|null/.test(prompt), prompt);
    });
  }
});

test('hodnoty: nejvýš 1 desetinné místo, úrovně 1–4 celá čísla, počitatelné předměty celé', () => {
  for (const cat of categories) {
    forEachItem(cat.id, 20, (item, level) => {
      for (const value of Object.values(item.quantities)) {
        assert.ok(value.n > 0);
        assert.ok(decimalPlaces(value) <= 1, `${item.id}: ${value.n}/${value.d}`);
        if (value === item.quantities.rate) continue;
        if (level < 5 || item.countable) assert.equal(decimalPlaces(value), 0, item.id);
      }
      assert.ok(formatDecimal(item.expected).length <= 7);
    });
  }
});

test('konzistence: část = základ · procento / 100, výsledek po snížení a zvýšení, odpověď se vyhodnotí jako správná', () => {
  const answers = { 'pct-part': 'part', 'pct-whole': 'base', 'pct-rate': 'rate', 'pct-decrease': 'result', 'pct-increase': 'result' };
  for (const cat of categories) {
    forEachItem(cat.id, 30, (item) => {
      const { base, rate, part, result } = item.quantities;
      assert.ok(equalsValue(part, mul(base, { n: rate.n, d: rate.d * 100 })), item.id);
      if (cat.id === 'pct-decrease') assert.ok(equalsValue(result, sub(base, part)), item.id);
      if (cat.id === 'pct-increase') assert.ok(equalsValue(result, add(base, part)), item.id);
      assert.ok(equalsValue(item.expected, item.quantities[answers[cat.id]]), item.id);
      assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(item.expected) }).status, 'correct');
      assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(item.expected).replace(',', '.') }).status, 'correct');
      assert.equal(evaluate('decimal', item.expected, { v: formatDecimal(add(item.expected, { n: 1, d: 1 })) }).status, 'wrong');
    });
  }
});

test('procenta patří do množiny úrovně, zvýšení nepřesáhne strop, snížení je pod 100 %', () => {
  for (const cat of categories) {
    forEachItem(cat.id, 40, (item, level) => {
      const params = LEVELS[level - 1];
      const p = percentValue(item.quantities.rate);
      assert.ok(params.percents.includes(p) || params.extra.includes(p), `${item.id}: ${p} %`);
      assert.ok(item.quantities.base.n <= params.maxBase);
      if (cat.id === 'pct-increase') assert.ok(p <= params.maxIncrease);
      if (cat.id === 'pct-decrease') assert.ok(p < 100);
    });
  }
  const extras = new Set();
  forEachItem('pct-part', 50, (item, level) => {
    const p = percentValue(item.quantities.rate);
    if (LEVELS[4].extra.includes(p)) extras.add(`${level}:${p}`);
    if (level < 5) assert.ok(LEVELS[level - 1].percents.includes(p), `${item.id}: ${p} %`);
  });
  assert.deepEqual([...extras].sort(), ['5:0.5', '5:12.5', '5:2.5']);
});

test('zadání: úrovně 1–3 jen „hezká“ procenta, slovní i holé úlohy se generují', () => {
  const seen = { story: 0, plain: 0 };
  forEachItem('pct-part', 60, (item, level) => {
    const p = percentValue(item.quantities.rate);
    if (level === 1) assert.ok([10, 25, 50].includes(p));
    if (level === 2) assert.equal(p % 10, 0);
    if (level === 3) assert.equal(p % 5, 0);
    seen[/^\d+(,\d)? % ze? /.test(item.display.prompt[0].v) ? 'plain' : 'story']++;
  });
  assert.ok(seen.story > 0 && seen.plain > 0);
});

test('subject: tři témata, unikátní id kategorií, generate a makeQuestion pro všechny úrovně', async () => {
  const loaded = await subject.loadCategories();
  const ids = loaded.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual((await subject.loadTopics()).map((t) => t.id), ['fractions', 'percent', 'percent-permille']);
  assert.ok(categories.every((c) => loaded.find((l) => l.id === c.id).topic === 'percent'));
  assert.ok(loaded.filter((l) => l.topic === 'fractions').length > 0);
  for (const level of LEVEL_NUMBERS) {
    const items = subject.generate(ids, 40, { rng: seeded(level), level });
    assert.equal(items.length, 40);
    for (const item of items) {
      const question = subject.makeQuestion(item);
      assert.equal(question.answerType, item.answerType);
      assert.ok(question.prompt.length > 0 && question.task.length > 0);
    }
  }
  assert.ok(subject.hintFor('pct-part'));
});

test('předložka: „ze“ před 6, 7, 16, 17, 60–79, 100–199, 600–799, jinak „z“', () => {
  const withZe = new Set([6, 7, 16, 17, ...Array.from({ length: 20 }, (_, i) => 60 + i), ...Array.from({ length: 100 }, (_, i) => 100 + i),
    ...Array.from({ length: 200 }, (_, i) => 600 + i)]);
  for (let n = 1; n <= 1000; n++) {
    const word = withZe.has(n) ? 'ze' : 'z';
    assert.equal(preposition({ n, d: 1 }, false), `${word} ${n}`);
    assert.equal(preposition({ n, d: 1 }, true), `${word[0].toUpperCase()}${word.slice(1)} ${n}`);
  }
  assert.equal(preposition({ n: 60, d: 1 }, false), 'ze 60');
  assert.equal(preposition({ n: 50, d: 1 }, false), 'z 50');
  assert.equal(preposition({ n: 125, d: 10 }, false), 'z 12,5');
});

test('počitatelné předměty: 1 kus ve 4. pádě („přečetl jsem 1 stránku“)', () => {
  let single = 0;
  for (const level of LEVEL_NUMBERS) {
    const rng = seeded(level * 91);
    for (const id of ['pct-whole', 'pct-rate']) {
      for (let i = 0; i < 4000; i++) {
        const prompt = category(id).generate(rng, level).display.prompt[0].v;
        assert.ok(!/\b1 (stránka|kulička|nálepka)\b/.test(prompt), prompt);
        if (/\b1 stránku\b/.test(prompt)) single++;
      }
    }
  }
  assert.ok(single > 0);
});

test('celek z části: na úrovních 4 a 5 jen násobky 5 % (na 5 navíc 0,5; 2,5; 12,5 %)', () => {
  for (const level of [4, 5]) {
    const rng = seeded(level * 5);
    for (let i = 0; i < 1000; i++) {
      const p = percentValue(category('pct-whole').generate(rng, level).quantities.rate);
      assert.ok(p % 5 === 0 || (level === 5 && LEVELS[4].extra.includes(p)), `${p} %`);
    }
  }
});

test('příběhy: základ leží v rozsahu příběhu i úrovně', () => {
  let generated = 0;
  for (const [kind, list] of Object.entries(STORIES)) {
    for (const story of list) {
      assert.ok(story.min <= story.max && story.min > 0);
      for (const level of LEVEL_NUMBERS) {
        const rng = seeded(level * 13);
        for (let i = 0; i < 200; i++) {
          let q;
          try {
            q = pickQuantities(rng, LEVELS[level - 1], kind, story);
          } catch (error) {
            if (error instanceof Rejected) continue;
            throw error;
          }
          generated++;
          assert.ok(q.base.n >= story.min && q.base.n <= story.max, `${kind}: ${q.base.n}`);
          assert.ok(q.base.n <= LEVELS[level - 1].maxBase);
        }
      }
    }
  }
  assert.ok(generated > 0);
});

test('úroveň 4: žádný základ netvoří výrazný podíl úloh', () => {
  const counts = new Map();
  const rng = seeded(4242);
  const total = 6000;
  for (let i = 0; i < total; i++) {
    const base = categories[i % categories.length].generate(rng, 4).quantities.base.n;
    counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  assert.ok(Math.max(...counts.values()) / total < 0.12);
});

test('postup: 1 % základu i všechny mezikroky mají nejvýš 1 desetinné místo', () => {
  for (const cat of categories) {
    forEachItem(cat.id, 80, (item) => {
      const { base, rate, part, result } = item.quantities;
      for (const value of [base, rate, part, result, { n: base.n, d: base.d * 100 }]) {
        assert.ok(decimalPlaces(value) <= 1, `${item.id}: ${value.n}/${value.d}`);
      }
      for (const step of item.display.steps) {
        for (const [, digits] of step.matchAll(/\d+,(\d+)/g)) assert.ok(digits.length <= 1, `${item.id}: ${step}`);
      }
    });
  }
});
