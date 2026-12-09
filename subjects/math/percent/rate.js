import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-rate',
  title: 'Kolik procent',
  task: 'Spočítej, kolik procent',
  answerType: 'decimal',
  hint: {
    rule: 'Zapiš část / celek jako zlomek a uprav ho (rozšiř nebo zkrať) na jmenovatel 100, čitatel je počet procent. Odpověď piš jen číslem, bez znaku %.',
    example: [text('15 z 60: 15/60 = 25/100 = 25 %')],
  },

  /** Část a celek, hledaný počet procent (nejvýš 1 desetinné místo). */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'rate', rng, level);
  },
};
