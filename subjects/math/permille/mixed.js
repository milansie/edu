import { generateProblem, PERMILLE } from '../percent/problem.js';
import { LEVELS } from './levels.js';
import { STORIES } from './stories.js';

/** Podíl úloh zadaných v promile; zbytek je v procentech. */
const PERMILLE_SHARE = 0.5;

const PERMILLE_CONFIG = { levels: LEVELS, stories: STORIES };

/**
 * Úloha typu `kind` (`'part'`, `'whole'`, `'rate'`, `'decrease'`, `'increase'`) pro úroveň `level`
 * v náhodně zvolené jednotce: promile s parametry z `permille/`, jinak procenta s parametry z `percent/`.
 */
export function generateMixed(category, kind, rng, level) {
  if (rng() < PERMILLE_SHARE) return generateProblem(category, kind, rng, level, PERMILLE, PERMILLE_CONFIG);
  return generateProblem(category, kind, rng, level);
}
