import {buildSync} from 'esbuild';
import {readFileSync} from 'node:fs';

const asset=(name,encoding='utf8')=>readFileSync('src/twin/'+name,encoding);
export const twinJs=buildSync({
  entryPoints:['src/twin/main.js'],bundle:true,write:false,minify:true,format:'iife',
  define:{
    __EAP_REPORT_IMAGE__:JSON.stringify('data:image/jpeg;base64,'+asset('eap-report-original.jpg','base64')),
    __TEMPLATE__:JSON.stringify(asset('page.html')),
    __STYLES__:JSON.stringify(asset('style.css'))
  }
}).outputFiles[0].text;
