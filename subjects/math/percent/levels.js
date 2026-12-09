const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/**
 * Parametry úrovní 1–5 pro procenta:
 * `percents` = počty procent, ze kterých se vybírá (mohou mít 1 desetinné místo),
 * `extra` a `extraShare` = další „těžší“ procenta a podíl úloh, které je použijí místo `percents`,
 * `wholePercents` = procenta pro úlohy na celek (nepovinné, jinak `percents`),
 * `maxBase` = největší základ (celek), `baseStep` = základ je jeho násobkem (1 % základu má nejvýš 1 desetinné místo, proto násobky 10),
 * `maxIncrease` = nejvyšší procento u zvýšení (snížení je vždy pod 100 %),
 * `decimals` = nejvíc desetinných míst části a výsledku u dělitelných veličin (u počitatelných předmětů vždy 0).
 */
export const LEVELS = [
  { percents: [10, 25, 50], extra: [], extraShare: 0, maxBase: 100, baseStep: 10, maxIncrease: 50, decimals: 0 },
  { percents: range(10, 90, 10), extra: [], extraShare: 0, maxBase: 200, baseStep: 10, maxIncrease: 50, decimals: 0 },
  { percents: range(5, 95, 5), extra: [], extraShare: 0, maxBase: 500, baseStep: 10, maxIncrease: 50, decimals: 0 },
  { percents: range(1, 99, 1), wholePercents: range(5, 95, 5), extra: [], extraShare: 0, maxBase: 1000, baseStep: 10, maxIncrease: 50, decimals: 0 },
  { percents: range(1, 99, 1), wholePercents: range(5, 95, 5), extra: [0.5, 2.5, 12.5], extraShare: 0.4, maxBase: 1000, baseStep: 10, maxIncrease: 100, decimals: 1 },
];
