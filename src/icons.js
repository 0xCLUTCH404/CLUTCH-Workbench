/** Local brand artwork. Names are stable asset IDs, never user input. */
export const toolIconIds = Object.freeze([
  'json', 'csv', 'jsoncsv', 'urlinspect', 'regex', 'sha', 'password', 'jwt',
  'redact', 'uuid', 'stats', 'case', 'diff', 'lines', 'base64', 'urlcode',
  'hex', 'timestamp', 'color', 'html', 'units',
]);
export const categoryIconIds = Object.freeze([
  'category-data', 'category-security', 'category-text', 'category-convert',
]);
export const iconFiles = Object.freeze([...toolIconIds, ...categoryIconIds]
  .map(id => 'assets/icons/' + id + '.webp'));
export function iconPath(id) {
  const path = 'assets/icons/' + id + '.webp';
  if (!iconFiles.includes(path)) throw new Error('Unknown icon: ' + id);
  return path;
}
