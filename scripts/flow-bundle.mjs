import {buildSync} from 'esbuild';
const {outputFiles}=buildSync({
  entryPoints:['src/production-flow.jsx'],bundle:true,minify:true,write:false,
  outdir:'dist',format:'iife',globalName:'EapFlow',define:{'process.env.NODE_ENV':'"production"'}
});
const reports=buildSync({entryPoints:['src/report-pdf.js'],bundle:true,minify:true,write:false,format:'iife',globalName:'EapReports'});
export const flowJs=reports.outputFiles[0].text+'\n;'+outputFiles.find(f=>f.path.endsWith('.js')).text+'\n;';
export const flowCss=outputFiles.find(f=>f.path.endsWith('.css')).text;

