import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const build=readFileSync("scripts/build.mjs","utf8");
const source=readFileSync("src/app.js","utf8");
const css=readFileSync("src/theme-white.css","utf8");

assert.ok(build.lastIndexOf('src/theme-white.css')>build.lastIndexOf('src/audit-print.css'),"A camada do tema branco precisa ser carregada por ultimo.");
for(const token of ["--paper","--card","--panel","--surface","--text","--ink","--muted","--line","--green-bg","--amber-bg","--red-bg"]){
  assert.ok(source.includes(`\"${token}\"`),`Alias global ausente: ${token}`);
}
for(const area of [
  'input:not([type="checkbox"])',"tbody tr:hover td",".drawer,.modal,.settings-menu",".gd-app-eap[data-theme]",".ib-root-eap",".twin-view-card,.twin-data-panel",".skill-operation-card",".ai-assistant"
])assert.ok(css.includes(area),`Cobertura clara ausente: ${area}`);
assert.match(css,/input,textarea\)::placeholder\{[^}]*--light-muted/s,"Placeholder do modo claro sem contraste explicito.");
assert.match(css,/input,select,textarea\):disabled\{[^}]*-webkit-text-fill-color/s,"Campos desabilitados sem cor legivel no modo claro.");
assert.match(css,/option\{[^}]*--light-surface[^}]*--light-text/s,"Opcoes nativas nao acompanham o tema claro.");
assert.match(css,/twin-stage[^\n]*color-scheme:dark/s,"Viewport 3D nao foi isolado dos paineis claros.");

console.log("OK: modo claro possui camada final para tipografia, campos, tabelas, estados e modulos especializados.");
