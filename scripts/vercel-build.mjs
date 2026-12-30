import './build.mjs';
import {mkdirSync, writeFileSync} from 'node:fs';
const {default:worker}=await import('../dist/server/index.js');
const out='vercel-public';
mkdirSync(out,{recursive:true});
for(const name of ['index.html','gemeo-digital.jpg','app.js','twin.js','flow.js','reports.js','excel.js','app.css','manifest.webmanifest','sw.js','offline.html','eap-system-gray-v1.png','eap-login-cosmic-waves.png',...[32,64,192,512].map(size=>'eap-app-blue-v1-'+size+'.png')]){
  const response=await worker.fetch(new Request('https://localhost/'+(name==='index.html'?'':name)),{});
  if(!response.ok || (name.endsWith('.png') && response.headers.get('content-type')!=='image/png')) throw Error(name);
  writeFileSync(out+'/'+name,new Uint8Array(await response.arrayBuffer()));
}
