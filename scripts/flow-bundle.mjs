import {buildSync} from 'esbuild';
const {outputFiles}=buildSync({
  entryPoints:['src/production-flow.jsx'],bundle:true,minify:true,write:false,
  outdir:'dist',format:'iife',globalName:'EapFlow',define:{'process.env.NODE_ENV':'"production"'}
});
import {readFileSync} from 'node:fs';
const logo=readFileSync('src/eap-report-original.jpg').toString('base64');
const library=(globalName,contents)=>buildSync({
  stdin:{contents,resolveDir:process.cwd()},bundle:true,minify:true,write:false,format:'iife',globalName,
  define:{__EAP_REPORT_IMAGE__:"globalThis.EapReports.logo"}
}).outputFiles[0].text;
export const reportsJs=library('EapReports', "export const logo="+JSON.stringify(logo)+";export {reportPdf} from './src/report-pdf.js';export {reportPdf as closingPdf} from './src/twin/report-pdf.js'");
export const excelJs=library('EapExcel',"export {default} from 'exceljs/dist/exceljs.min.js'");
export const flowJs=outputFiles.find(f=>f.path.endsWith('.js')).text;
export const flowCss=outputFiles.find(f=>f.path.endsWith('.css')).text;

