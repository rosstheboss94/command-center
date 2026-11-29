// Package-owned retirement set. Names trigger refusal; only verified inventories authorize removal.
import { retiredSkills } from '../skills/ready/cc/scripts/skill-policy.mjs';
export { retiredSkills };
export function retiredPath(path) {
  return /^(?:skills|\.(?:agents|claude|grok)\/skills)\//.test(path) && retiredSkills.includes(path.split('/')[path.startsWith('skills/') ? 1 : 2]);
}
