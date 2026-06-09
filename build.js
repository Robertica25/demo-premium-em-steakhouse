// build.js — Premium template builder
// Usage: node build.js [config.json] [output.html]
const fs = require('fs');
const path = require('path');

const configFile = process.argv[2] || 'config.json';
const outputFile = process.argv[3] || 'index.html';

const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
let html = fs.readFileSync('template.html', 'utf8');

// Simple {{key}} replacements
html = html.replace(/\{\{([^#/][^}]*)\}\}/g, (match, key) => {
  const keys = key.trim().split('.');
  let val = config;
  for (const k of keys) {
    if (val == null) return match;
    // Handle array index notation like [0]
    const arrMatch = k.match(/^(\w+)\[(\d+)\]$/);
    if (arrMatch) val = val[arrMatch[1]]?.[parseInt(arrMatch[2])];
    else val = val[k];
  }
  return val != null ? val : match;
});

// {{#array}} ... {{/array}} — loop blocks
html = html.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (match, key, block) => {
  const arr = config[key];
  if (!Array.isArray(arr)) return '';
  return arr.map(item =>
    block.replace(/\{\{([^}]+)\}\}/g, (m, k) => item[k.trim()] ?? '')
  ).join('');
});

fs.writeFileSync(outputFile, html, 'utf8');
console.log(`✓ Built: ${outputFile}`);

// Verify no leftover placeholders
const leftover = (html.match(/\{\{[^}]+\}\}/g) || []);
if (leftover.length) {
  console.warn(`⚠ Placeholders neînlocuite: ${leftover.join(', ')}`);
} else {
  console.log('✓ 0 placeholdere rămase');
}
