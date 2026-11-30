import fs from 'node:fs';
import vm from 'node:vm';

const required = [
  'www/index.html',
  'www/manifest.webmanifest',
  'www/icon.svg',
  'www/sw.js',
  'capacitor.config.json'
];
for (const file of required) {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    throw new Error(`Missing or empty required file: ${file}`);
  }
}
const html = fs.readFileSync('www/index.html', 'utf8');
const scriptBlocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if (!scriptBlocks.length) throw new Error('No inline JavaScript found');
for (const [i, match] of scriptBlocks.entries()) {
  new vm.Script(match[1], { filename: `index-inline-${i + 1}.js` });
}
for (const feature of ['toggleLang', 'startExam', 'importBank', 'exportBackup', 'includeExternal']) {
  if (!html.includes(feature)) throw new Error(`Expected feature missing: ${feature}`);
}
const config = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
if (config.appId !== 'com.pharmamaster.study' || config.webDir !== 'www') {
  throw new Error('Capacitor configuration mismatch');
}
console.log(`PASS: ${required.length} files present; ${scriptBlocks.length} inline script block(s) parse; core feature markers found.`);
