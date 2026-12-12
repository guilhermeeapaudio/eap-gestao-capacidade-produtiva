import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {reportPdf} from '../src/report-pdf.js';

const rows=Array.from({length:95},(_,i)=>['REF-'+i,'Produto de teste com descrição extensa para verificar as quebras de linha e a continuidade dos dados', 'Semiacabado','N/I\nEstoque não integrado','2.620\nPlanejado − realizado','-4\nCapacidade − planejado']);
const pdf=reportPdf({title:'Painel Executivo',context:'DADOS DE TESTE / DEMONSTRAÇÃO',sections:[
  {title:'Produtos semiacabados',head:['Código','Descrição completa','Classificação','Saldo de estoque','Saldo a produzir','Saldo de capacidade'],rows},
  {title:'Capacidade versus demanda',head:['Produto','Capacidade','Demanda','Capacidade / Demanda'],rows:[['P400-8','254','400','']],bars:[[254,400]]}
]},readFileSync('src/eap-report-original.jpg').toString('base64'));
const bytes=Buffer.from(pdf.output('arraybuffer'));
assert(bytes.includes(Buffer.from('/Mask [255 255 255 255 255 255')));
assert(bytes.includes(readFileSync('src/eap-report-original.jpg')));
assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
assert(bytes.toString('ascii').trimEnd().endsWith('%%EOF'));
assert(pdf.getNumberOfPages()>1);
assert(Math.abs(pdf.internal.pageSize.getWidth()-297)<0.1);
assert.equal(pdf.lastAutoTable.body.length,1);
console.log('PDF A4 validado em',pdf.getNumberOfPages(),'páginas.');
export {bytes};
