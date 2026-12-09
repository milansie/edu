import { text } from '../fractions/helpers.js';
import { generateMixed } from './mixed.js';

export default {
  id: 'pm-decrease',
  title: 'Snížení o procenta nebo promile',
  task: 'Spočítej po snížení',
  answerType: 'decimal',
  hint: {
    rule: 'Po snížení o p % zbývá 100 % − p % původní hodnoty: spočítej 1 % a vynásob tím, co zbývá. U promile spočítej 1 ‰, vynásob ho p (to je ubrané množství) a odečti od původní hodnoty.',
    example: [text('80 sníženo o 25 %: zbývá 75 % → 1 % = 0,8 → 75 % = 60; 5000 sníženo o 3 ‰: 1 ‰ = 5 → 3 ‰ = 15 → 5000 − 15 = 4985')],
  },

  /** Základ a snížení v % nebo ‰ (losuje se), hledaný výsledek po snížení. */
  generate(rng, level = 1) {
    return generateMixed(this.id, 'decrease', rng, level);
  },
};
