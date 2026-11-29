// Canonical ownership is maintenance responsibility, not exclusive availability.
// Retired names are provenance for synchronization, never active catalog entries.
export const retiredSkills = Object.freeze(['accessibility-engineering', 'deprecation-and-migration', 'doubt-driven-development', 'source-driven-development']);
export const stages = ['intake', 'spec', 'plan', 'build', 'verify', 'review', 'approve', 'deliver', 'ready'];
const owned = {
  intake: ['interview-me', 'idea-refine'],
  spec: ['spec-driven-development', 'constraint-driven-development'],
  plan: ['planning-and-task-breakdown'],
  build: ['incremental-implementation', 'frontend-ui-engineering', 'api-and-interface-design', 'code-simplification', 'observability-and-instrumentation'],
  verify: ['test-driven-development', 'browser-testing-with-devtools', 'debugging-and-error-recovery'],
  review: ['code-review-and-quality', 'security-and-hardening', 'performance-optimization'],
  approve: [],
  deliver: ['git-workflow-and-versioning', 'ci-cd-and-automation', 'documentation-and-adrs', 'shipping-and-launch'],
  ready: ['cc', 'using-agent-skills', 'context-engineering'],
};
export const ownership = Object.freeze(Object.fromEntries(Object.entries(owned).flatMap(([step, names]) => names.map(name => [name, step]))));
const crossCutting = ['using-agent-skills', 'context-engineering'];
const roles = {
  intake: owned.intake,
  spec: [...owned.spec, 'api-and-interface-design', 'security-and-hardening'],
  plan: ['planning-and-task-breakdown', 'incremental-implementation', 'test-driven-development'],
  builder: [...owned.build, ...owned.verify, 'security-and-hardening', 'performance-optimization', 'git-workflow-and-versioning', 'ci-cd-and-automation', 'documentation-and-adrs'],
  'review-code': ['code-review-and-quality', 'code-simplification', 'test-driven-development', 'api-and-interface-design'],
  'review-security': ['security-and-hardening', 'code-review-and-quality'],
  'review-ui': ['frontend-ui-engineering', 'browser-testing-with-devtools'],
  'review-ux': ['frontend-ui-engineering', 'code-review-and-quality'],
  approver: ['code-review-and-quality', 'shipping-and-launch'],
};
export const skillPolicy = { ownership, stages, crossCutting, roles };
export function selectSkills(catalog, role, explicit = [], { recovery = false } = {}) {
  if (!Object.hasOwn(roles, role)) throw new Error(`Invalid recovery/agent role: ${role}`);
  const retired = explicit.filter(name => retiredSkills.includes(name));
  if (retired.length) throw new Error(`Selected project skill is retired: ${retired.join(', ')}. Reconcile the project engineering-skill selections with the current catalog.`);
  const reasons = new Map();
  for (const [reason, names] of [['cross-cutting', crossCutting], ['role', roles[role]], ['project', explicit], ['recovery', recovery ? ['debugging-and-error-recovery'] : []]]) {
    for (const name of names) reasons.set(name, [...(reasons.get(name) || []), reason]);
  }
  return [...reasons.keys()].sort().flatMap(name => {
    const matches = catalog.filter(item => item.name === name);
    if (matches.length > 1) throw new Error(`Skill is ambiguous: ${name}`);
    if (!matches.length) {
      if (explicit.includes(name) || catalog.some(item => item.layout === 'nested')) throw new Error(`Selected project/bundled skill is missing: ${name}. Reconcile the project engineering-skill selections with the current catalog.`);
      return [];
    }
    if (matches[0].valid === false) throw new Error(`Selected skill is invalid: ${name}`);
    return [{ ...matches[0], workflowStep: matches[0].workflowStep ?? ownership[name] ?? null, selectionReason: reasons.get(name).join(', ') }];
  });
}
