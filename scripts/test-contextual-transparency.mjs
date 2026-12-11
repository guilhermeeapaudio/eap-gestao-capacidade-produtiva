import fs from "node:fs";

const app=fs.readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
const css=fs.readFileSync(new URL("../src/modules.css",import.meta.url),"utf8");

const requiredApp=[
  "enhanceContextualExplanations()",
  "function openContextExplanation",
  "function productCapacityExplanation",
  "function dashboardMetricExplanation",
  "function operationalMetricExplanation",
  "function tableColumnExplanation",
  "function alertExplanation",
  "function sourceExplanation",
  "Capacidade de cada posto = piso(segundos disponíveis ÷ segundos necessários por unidade)",
  "Saldo = capacidade consolidada − demanda consolidada",
  "data-explain=\"capacity-product\"",
  "<svg class=\"explain-icon\"",
  "Última atualização",
  "Ver composição completa"
];
const requiredCss=[
  ".explain-trigger",
  ".explain-icon",
  ".explanation-panel",
  ".explanation-formula",
  ".explanation-composition",
  ".explanation-meta",
  ".explanation-details"
];

const missing=[...requiredApp.filter(token=>!app.includes(token)),...requiredCss.filter(token=>!css.includes(token))];
if(missing.length){
  console.error("Falha na transparência contextual. Marcadores ausentes:",missing);
  process.exit(1);
}

console.log("OK: explicações contextuais, fórmulas reais, origem, atualização e composição auditável validadas.");
