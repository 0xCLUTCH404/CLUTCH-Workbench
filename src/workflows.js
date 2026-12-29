import { tools, limit } from './tools.js?v=0.2.0';

// Only tools accepting a single text input are eligible. SHA hashes text only.
export const workflowTools = tools.filter(t => t.run && !t.noInput && !t.secondary && !t.number && !t.worker);
export const MAX_STEPS = 8;
export const MAX_SAVED = 5;
export const presets = [
  { name: 'JSON fingerprint', steps: [{ tool: 'json', option: 'minify' }, { tool: 'sha', option: 'SHA-256' }] },
  { name: 'Spreadsheet to Base64', steps: [{ tool: 'csv', option: ',' }, { tool: 'base64', option: 'encode' }] },
  { name: 'Clean and sort lines', steps: [{ tool: 'lines', option: 'nonempty' }, { tool: 'lines', option: 'unique' }, { tool: 'lines', option: 'sort' }] },
];

export function defaultStep(tool = 'json') {
  const t = workflowTools.find(t => t.id === tool);
  if (!t) throw new Error('Unsupported workflow tool.');
  return { tool: t.id, option: t.option?.values[0][0] ?? '' };
}

// Whitelist the configuration, including options; discard arbitrary extra fields.
export function validateWorkflow(steps) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > MAX_STEPS) {
    throw new Error(`Choose between 1 and ${MAX_STEPS} steps.`);
  }
  return steps.map(step => {
    const t = workflowTools.find(t => t.id === step?.tool);
    if (!t) throw new Error('Unsupported workflow tool.');
    const option = step.option;
    if (t.option ? !t.option.values.some(([value]) => value === option) : option !== '') {
      throw new Error('Invalid workflow option.');
    }
    return { tool: t.id, option };
  });
}

export function readSavedWorkflows(value) {
  if (!Array.isArray(value)) return [];
  const saved = [];
  for (const steps of value.slice(0, MAX_SAVED)) {
    try { saved.push(validateWorkflow(steps)); } catch { /* ignore invalid stored configurations */ }
  }
  return saved;
}

export async function runWorkflow(input, steps, { onStep = () => {}, cancelled = () => false } = {}) {
  let value = limit(input);
  const recipe = validateWorkflow(steps);
  for (const [index, step] of recipe.entries()) {
    if (cancelled()) throw new Error('Workflow cancelled.');
    const tool = workflowTools.find(t => t.id === step.tool);
    onStep(index, tool.name);
    // Yield to painting and navigation between operations, even for sync tools.
    await new Promise(resolve => setTimeout(resolve, 0));
    if (cancelled()) throw new Error('Workflow cancelled.');
    try {
      value = await tool.run(value, step.option);
      limit(value);
    } catch {
      // Parser exceptions may contain snippets of input. Keep workflow errors metadata-only.
      throw new Error(`Step ${index + 1} (${tool.name}) failed: check its input format and the 250,000-character limit.`);
    }
  }
  if (cancelled()) throw new Error('Workflow cancelled.');
  return value;
}
