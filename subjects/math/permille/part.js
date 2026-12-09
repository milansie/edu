import { text } from '../fractions/helpers.js';
import { generateMixed } from './mixed.js';

export default {
  id: 'pm-part',
  title: 'Část z celku',
  task: 'Spočítej část',
  answerType: 'decimal',
  hint: {
    rule: 'Najdi 1 % (celek : 100) nebo 1 ‰ (celek : 1000) a vynásob počtem procent nebo promile. 10 % = celek : 10, 1 % = 10 ‰.',
    example: [text('20 % ze 150: 1 % = 1,5 → 20 % = 30; 3 ‰ z 5000: 1 ‰ = 5 → 3 ‰ = 15')],
  },

  /** Sazba (% nebo ‰, losuje se) a celek, hledaná část (nejvýš 1 desetinné místo). */
  generate(rng, level = 1) {
    return generateMixed(this.id, 'part', rng, level);
  },
};
