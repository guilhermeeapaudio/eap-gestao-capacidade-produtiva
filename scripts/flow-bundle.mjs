import {buildSync} from 'esbuild';
const {outputFiles}=buildSync({
  entryPoints:['src/production-flow.jsx'],bundle:true,minify:true,write:false,
  outdir:'dist',format:'iife',globalName:'EapFlow',define:{'process.env.NODE_ENV':'"production"'}
});
import {readFileSync} from 'node:fs';
const logo=readFileSync('src/eap-report-original.jpg').toString('base64');
const reports=buildSync({define:{__EAP_REPORT_IMAGE__:JSON.stringify(logo)},entryPoints:['src/report-pdf.js'],bundle:true,minify:true,write:false,format:'iife',globalName:'EapReports'});
export const flowJs=reports.outputFiles[0].text+'\n;'+outputFiles.find(f=>f.path.endsWith('.js')).text+'\n;';
export const flowCss=outputFiles.find(f=>f.path.endsWith('.css')).text;

