import nomusRoutes from '../src/nomus-active-routes.json' with {type:'json'};
import dashboardBom from '../src/dashboard-bom.json' with {type:'json'};
// Keep production state in the existing EAP Worker. Only relay EAP's own session.
const upstream='https://eap-gestao-capacidade-produtiva.jessica940563.chatgpt.site';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store');
  const url=new URL(req.url,'https://localhost');
  if(url.pathname==='/api/relay'){
    const route=url.searchParams.get('__route');
    if(!route || route.split('/').some(part=>!part || part==='.' || part==='..'))
      return res.status(404).end();
    url.pathname='/api/'+route.split('/').map(encodeURIComponent).join('/');
  }
  url.searchParams.delete('__route');
  if(!url.pathname.startsWith('/api/')) return res.status(404).end();
  const write=!['GET','HEAD'].includes(req.method);
  if(write && (req.headers.origin!=='https://'+req.headers.host || req.headers['sec-fetch-site']==='cross-site'))
    return res.status(403).json({error:'Origem não autorizada.'});
  const headers=new Headers();
  for(const name of ['content-type','accept','if-match','if-none-match']){
    if(req.headers[name]) headers.set(name,req.headers[name]);
  }
  const session=req.headers.cookie?.split(/;\s*/).find(c=>c.startsWith('eap_session='));
  if(session) headers.set('cookie',session);
  if(write) headers.set('origin',upstream);
  try {
    const response=await fetch(upstream+url.pathname+url.search,{
      method:req.method, headers, redirect:'error',
      ...(write?{body:req,duplex:'half'}:{})
    });
    for(const name of ['content-type','content-disposition','etag','x-eap-release']){
      if(response.headers.has(name)) res.setHeader(name,response.headers.get(name));
    }
    const cookie=response.headers.getSetCookie().find(c=>c.startsWith('eap_session='));
    if(cookie) res.setHeader('Set-Cookie',cookie);
    if(req.method==='GET'&&url.pathname==='/api/bootstrap'&&response.status===200){
      const data=await response.json();
      res.removeHeader('etag');
      return res.status(200).json(data.state?{...data,dashboardBom,nomusRoutes}:data);
    }
    res.status(response.status).end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.status(502).json({error:'Servidor EAP indisponível. Tente novamente.'});
  }
}
