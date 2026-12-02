import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-increase',
  title: 'Zvýšení o procenta',
  task: 'Spočítej po zvýšení',
  answerType: 'decimal',
  hint: {
    rule: 'Po zvýšení o p % je to 100 % + p % původní hodnoty. Spočítej 1 % a vynásob tím, co vyjde.',
    example: [text('80 zvýšeno o 25 %: je to 125 % → 1 % = 0,8 → 125 % = 100')],
  },

  /** Základ a zvýšení v procentech, hledaný výsledek po zvýšení. */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'increase', rng, level);
  },
};
