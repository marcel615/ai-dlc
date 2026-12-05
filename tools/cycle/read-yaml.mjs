import { readFileSync } from 'node:fs';

try {
  const [path] = process.argv.slice(2);
  if (!path || process.argv.length !== 3) throw new Error('Usage: node read-yaml.mjs <yaml-file>');

  const source = readFileSync(path, 'utf8');
  const { parseDocument } = await import('yaml').catch((error) => {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    throw new Error('Install the cycle tools with npm ci --prefix tools/cycle --ignore-scripts');
  });
  const document = parseDocument(source, { stringKeys: true, uniqueKeys: true });
  const problem = document.errors[0] ?? document.warnings[0];
  if (problem) throw new Error(`Invalid YAML in ${path}: ${problem.code}`);

  const value = document.toJS();
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) {
    throw new Error(`Expected a YAML mapping in ${path}`);
  }
  console.log(JSON.stringify(value));
} catch (error) {
  console.error(`read-yaml: ${error.message}`);
  process.exitCode = 1;
}
