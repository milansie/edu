import { text } from '../fractions/helpers.js';
import { generateMixed } from './mixed.js';

export default {
  id: 'pm-whole',
  title: 'Celek z části',
  task: 'Spočítej celek',
  answerType: 'decimal',
  hint: {
    rule: 'Nejdřív zjisti, kolik je 1 % nebo 1 ‰ (část : počet), pak vynásob 100 nebo 1000.',
    example: [text('10 % je 50: 1 % = 5 → 100 % = 500; 4 ‰ je 20: 1 ‰ = 5 → 1000 ‰ = 5000')],
  },

  /** Sazba (% nebo ‰, losuje se) a část, hledaný celek. */
  generate(rng, level = 1) {
    return generateMixed(this.id, 'whole', rng, level);
  },
};
