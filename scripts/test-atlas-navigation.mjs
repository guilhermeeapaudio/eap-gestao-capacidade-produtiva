import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
const part=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)));
const intent=vm.runInNewContext([
  part("const NAV_GROUPS","const CONSOLIDATED_WORKSPACES"),
  source.match(/const normalizedKey = .+/)[0],
  part("const assistantAliases","function assistantNavigate"),
  "assistantIntent"
].join("\n"));
for(const [request,view] of [
  ["me direcione até a tela de gemeo digital","digitalTwin"],
  ["Atlas, me leve ao Gêmeo Digital 3D, por favor","digitalTwin"],
  ["quero entrar no painel executivo","dashboard"],
  ["abra a matriz de habilidades","skills"],
  ["Onde fica a tela de produtos?","products"],
  ["não abra o painel",undefined],
  ["qual a capacidade do P400-8?",undefined],
  ["e o gargalo?",undefined],
  ["crie um estudo de capacidade",undefined]
]) assert.equal(intent(request).view,view,request);
assert.ok(!source.includes("\x08"),"Verifique os limites de palavras nas expressões regulares");
console.log("Atlas: destinos e distinção entre consultas e navegação validados.");

const chat=vm.runInNewContext([
  'const currentUser={name:"Ana Silva"},assistantContext={},assistantHistory=[],esc=String;',
  part("function atlasDialogue","function atlasFollowUp"),
  "atlasDialogue"
].join("\n"));
const say=text=>chat(intent(text).q,text);
assert.match(say("olá, qual o seu nome?"),/Atlas Quantum/);
assert.match(say("Como posso te chamar?"),/Atlas Quantum/);
assert.match(say("Me chama de Bia"),/Bia/);
assert.match(say("tudo bem?"),/Bia/);
assert.match(say("qual o meu nome?"),/Bia/);
assert.equal(say("Oi, abra o Gêmeo Digital"),null);
assert.equal(say("Bom dia, qual a capacidade do P400-8?"),null);
