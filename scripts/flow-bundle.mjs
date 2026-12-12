import {buildSync} from 'esbuild';
const {outputFiles}=buildSync({
  entryPoints:['src/production-flow.jsx'],bundle:true,minify:true,write:false,
  outdir:'dist',format:'iife',globalName:'EapFlow',define:{'process.env.NODE_ENV':'"production"'}
});
export const flowJs=outputFiles.find(f=>f.path.endsWith('.js')).text+'\n;';
export const flowCss=outputFiles.find(f=>f.path.endsWith('.css')).text;

