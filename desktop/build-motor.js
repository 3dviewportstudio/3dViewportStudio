// Copia el motor de estafas de la web (src/lib/escudo/scam.ts) a JavaScript para la app de escritorio.
// Así el PC y la web usan exactamente las mismas reglas. Ejecuta: npm run motor
const fs = require('fs');
const path = require('path');
const ts = require(path.join(__dirname, '..', 'node_modules', 'typescript'));

const src = path.join(__dirname, '..', 'src', 'lib', 'escudo', 'scam.ts');
const out = ts.transpileModule(fs.readFileSync(src, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
fs.writeFileSync(path.join(__dirname, 'scam.js'), '// Generado por build-motor.js a partir de src/lib/escudo/scam.ts. No editar a mano.\n' + out);
console.log('Motor copiado a desktop/scam.js');
