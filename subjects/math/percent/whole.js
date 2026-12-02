import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-whole',
  title: 'Celek z části',
  task: 'Spočítej celek',
  answerType: 'decimal',
  hint: {
    rule: 'Nejdřív zjisti, kolik je 1 % (část : počet procent), pak vynásob 100.',
    example: [text('10 % je 50: 1 % = 5 → 100 % = 500')],
  },

  /** Počet procent a část, hledaný celek (100 %). */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'whole', rng, level);
  },
};
