import { text } from '../fractions/helpers.js';
import { generateProblem } from './problem.js';

export default {
  id: 'pct-rate',
  title: 'Kolik procent',
  task: 'Spočítej, kolik procent',
  answerType: 'decimal',
  hint: {
    rule: 'Podíl části a celku (část : celek) převeď na procenta, tedy vynásob 100. Odpověď piš jen číslem, bez znaku %.',
    example: [text('15 z 60: 15 : 60 = 0,25 = 25 %')],
  },

  /** Část a celek, hledaný počet procent (nejvýš 1 desetinné místo). */
  generate(rng, level = 1) {
    return generateProblem(this.id, 'rate', rng, level);
  },
};
