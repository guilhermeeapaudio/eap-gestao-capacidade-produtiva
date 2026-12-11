import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
const appearance=fs.readFileSync(new URL("../src/appearance.css",import.meta.url),"utf8");
const digitalTwin=fs.readFileSync(new URL("../src/digital-twin.css",import.meta.url),"utf8");
const match=source.match(/const THEME_OPTIONS = (\[[\s\S]*?\n  \]);/);
assert.ok(match,"THEME_OPTIONS não encontrado");
const themes=vm.runInNewContext(`(${match[1]})`);

const rgb=hex=>[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
const luminance=hex=>rgb(hex).map(value=>{const channel=value/255;return channel<=.03928?channel/12.92:((channel+.055)/1.055)**2.4;}).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const readable=background=>contrast("#111214",background)>=contrast("#f4f4f5",background)?"#111214":"#f4f4f5";
const problems=[];

for(const theme of themes){
  const {colors}=theme;
  const pairs=[
    ["texto/fundo",colors.text,colors.bg,4.5],
    ["texto/painel",colors.text,colors.panel,4.5],
    ["texto/superfície",colors.text,colors.surface,4.5],
    ["secundário/painel",colors.muted,colors.panel,4.5],
    ["secundário/fundo",colors.muted,colors.bg,4.5],
    ["botão",readable(colors.button),colors.button,4.5],
    ["primário",readable(colors.primary),colors.primary,4.5]
  ];
  for(const [label,foreground,background,minimum] of pairs){
    const ratio=contrast(foreground,background);
    if(ratio<minimum)problems.push(`${theme.name}: ${label} ${ratio.toFixed(2)}:1`);
  }
}

assert.deepEqual(problems,[],`Contrastes insuficientes:\n${problems.join("\n")}`);
assert.match(source,/--ap-primary-text/);
assert.match(source,/function contrastRatio/);
for(const selector of [".callout p",".workload p",".assignment-row small",".mini-stat small",".donut-center span",".donut-legend span"]){
  assert.ok(appearance.includes(selector),`Texto secundário sem token de contraste: ${selector}`);
}
assert.doesNotMatch(digitalTwin,/var\(--ap-inner/,'Gêmeo Digital ainda depende de --ap-inner, token inexistente que força campos escuros no tema claro.');
assert.match(digitalTwin,/\.twin-data-panel select\{[^}]*var\(--ap-surface[^}]*var\(--ap-text/s,'Seletores do Gêmeo Digital não acompanham superfície e texto do tema ativo.');
assert.match(digitalTwin,/\.twin-product-search input\{[^}]*var\(--ap-surface[^}]*var\(--ap-text/s,'Pesquisa de produtos do Gêmeo Digital não acompanha superfície e texto do tema ativo.');
assert.match(digitalTwin,/\.twin-data-panel select option\{[^}]*var\(--ap-surface[^}]*var\(--ap-text/s,'Opções dos seletores do Gêmeo Digital não acompanham o tema ativo.');
console.log(`OK: ${themes.length} temas auditados; texto, superfícies, botões e destaques atendem contraste mínimo de 4,5:1.`);
