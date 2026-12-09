import { text } from '../fractions/helpers.js';
import { generateMixed } from './mixed.js';

export default {
  id: 'pm-increase',
  title: 'Zvýšení o procenta nebo promile',
  task: 'Spočítej po zvýšení',
  answerType: 'decimal',
  hint: {
    rule: 'Po zvýšení o p % je to 100 % + p % původní hodnoty: spočítej 1 % a vynásob tím, co vyjde. U promile spočítej 1 ‰, vynásob ho p (to je přidané množství) a přičti k původní hodnotě.',
    example: [text('80 zvýšeno o 25 %: je to 125 % → 1 % = 0,8 → 125 % = 100; 5000 zvýšeno o 3 ‰: 1 ‰ = 5 → 3 ‰ = 15 → 5000 + 15 = 5015')],
  },

  /** Základ a zvýšení v % nebo ‰ (losuje se), hledaný výsledek po zvýšení. */
  generate(rng, level = 1) {
    return generateMixed(this.id, 'increase', rng, level);
  },
};
