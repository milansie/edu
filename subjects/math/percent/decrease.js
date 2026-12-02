import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-decrease',
  title: 'Snížení o procenta',
  task: 'Spočítej po snížení',
  answerType: 'decimal',
  hint: {
    rule: 'Po snížení o p % zbývá 100 % − p % původní hodnoty. Spočítej 1 % a vynásob tím, co zbývá.',
    example: [text('80 sníženo o 25 %: zbývá 75 % → 1 % = 0,8 → 75 % = 60')],
  },

  /** Základ a snížení v procentech, hledaný výsledek po snížení. */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'decrease', rng, level);
  },
};
