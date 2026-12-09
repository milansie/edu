import part from './part.js';
import whole from './whole.js';
import rate from './rate.js';
import decrease from './decrease.js';
import increase from './increase.js';
import convert from './convert.js';

/**
 * Kategorie tématu Procenta a promile. Kategorie:
 * `{ id, title, task, answerType, hint: { rule, example }, generate(rng, level = 1) → položka }`.
 */
export const categories = [part, whole, rate, decrease, increase, convert];
