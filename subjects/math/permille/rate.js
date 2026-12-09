import { text } from '../fractions/helpers.js';
import { generateMixed } from './mixed.js';

export default {
  id: 'pm-rate',
  title: 'Kolik procent nebo promile',
  task: 'Spočítej, kolik procent nebo promile',
  answerType: 'decimal',
  hint: {
    rule: 'Zapiš část / celek jako zlomek a uprav ho (rozšiř nebo zkrať) na jmenovatel 100 (procenta) nebo 1000 (promile), čitatel je počet. Odpověď piš jen číslem, bez znaku % a ‰.',
    example: [text('15 z 60: 15/60 = 25/100 = 25 %; 15 z 5000: 15/5000 = 3/1000 = 3 ‰')],
  },

  /** Část a celek, hledaná sazba v % nebo ‰ (losuje se; nejvýš 1 desetinné místo). */
  generate(rng, level = 1) {
    return generateMixed(this.id, 'rate', rng, level);
  },
};
