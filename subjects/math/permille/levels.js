const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const HIGH_RATE = { over: 100, baseStep: 1000 };

/**
 * Parametry úrovní 1–5 pro promile (stejné klíče jako `LEVELS` v `percent/levels.js`):
 * `percents` = počty promile, ze kterých se vybírá (mohou mít 1 desetinné místo),
 * `extra` a `extraShare` = další „těžší“ sazby a podíl úloh, které je použijí místo `percents`,
 * `wholePercents` a `ratePercents` = sazby pro úlohy na celek a na „kolik promile“ (nepovinné, jinak `percents`),
 * `maxBase` = největší základ (celek), `baseStep` = základ je jeho násobkem (1 ‰ základu má nejvýš 1 desetinné místo, proto násobky 100),
 * `highRate` (nepovinné) = `{ over, baseStep }`: u sazeb nad `over` je základ násobkem `baseStep` (1 ‰ vyjde celé, násobí se trojcifernou sazbou),
 * `maxIncrease` = nejvyšší sazba u zvýšení (snížení je vždy pod 1000 ‰),
 * `decimals` = nejvíc desetinných míst části a výsledku u dělitelných veličin (u počitatelných předmětů vždy 0).
 */
export const LEVELS = [
  { percents: [1, 5, 10, 50], extra: [], extraShare: 0, maxBase: 5000, baseStep: 1000, maxIncrease: 100, decimals: 0 },
  { percents: [...range(1, 10, 1), ...range(20, 100, 10)], extra: [], extraShare: 0, maxBase: 10000, baseStep: 100, maxIncrease: 100, decimals: 0 },
  { percents: range(1, 100, 1), extra: [], extraShare: 0, maxBase: 10000, baseStep: 100, maxIncrease: 100, decimals: 0 },
  { percents: range(1, 999, 1), wholePercents: range(5, 100, 5), ratePercents: range(5, 100, 5), extra: [], extraShare: 0, maxBase: 10000, baseStep: 100, highRate: HIGH_RATE, maxIncrease: 200, decimals: 0 },
  { percents: range(1, 999, 1), wholePercents: range(5, 100, 5), ratePercents: range(5, 100, 5), extra: [0.5, 2.5], extraShare: 0.4, maxBase: 10000, baseStep: 100, highRate: HIGH_RATE, maxIncrease: 500, decimals: 1 },
];
