import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-part',
  title: 'Část z celku',
  task: 'Spočítej část',
  answerType: 'decimal',
  hint: {
    rule: 'Najdi 1 % (celek : 100) a vynásob počtem procent. 10 % = celek : 10, 25 % = čtvrtina, 50 % = polovina.',
    example: [text('20 % ze 150: 1 % = 1,5 → 20 % = 30')],
  },

  /** Počet procent a celek, hledaná část (nejvýš 1 desetinné místo). */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'part', rng, level);
  },
};
