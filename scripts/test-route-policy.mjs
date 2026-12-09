import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data=JSON.parse(readFileSync("src/nomus-import-v2.json","utf8")).data;
const normalized=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
const active=item=>Boolean(item)&&!["inativo","inativa","obsoleto","obsoleta","excluido","excluida"].includes(normalized(item.status))&&item.activeInAnalysis!==false;
const products=new Map(data.products.map(item=>[item.id,item]));
const resources=new Map(data.resources.map(item=>[item.id,item]));
const centers=new Map(data.workCenters.map(item=>[item.id,item]));
const operationsByRoute=new Map();

for(const operation of data.operations){
  const valid=["ativo","ativa"].includes(normalized(operation.status))&&operation.isCapacityOperation!==false&&Number(operation.sequence)>0&&Number(operation.seconds)>0&&active(resources.get(operation.resourceId))&&active(centers.get(operation.workCenterId));
  if(!valid)continue;
  if(!operationsByRoute.has(operation.routeId))operationsByRoute.set(operation.routeId,[]);
  operationsByRoute.get(operation.routeId).push(operation);
}

const validRoutes=data.routes.filter(route=>{
  const operations=operationsByRoute.get(route.id)||[];
  return ["ativo","ativa"].includes(normalized(route.status))&&route.activeInAnalysis!==false&&active(products.get(route.productId))&&operations.length>0&&operations.every(operation=>operation.productId===route.productId);
});

assert.equal(validRoutes.length,456);
assert.equal(new Set(validRoutes.map(route=>route.productId)).size,456);
assert.ok(validRoutes.every(route=>(operationsByRoute.get(route.id)||[]).length>0));
const p400=data.products.find(product=>product.code==="P400-8");
const p400Routes=validRoutes.filter(route=>route.productId===p400.id);
assert.deepEqual(p400Routes.map(route=>route.name),["Padrão 09/26"]);
assert.equal(operationsByRoute.get(p400Routes[0].id).length,8);
console.log("OK: 456 roteiros válidos; P400-8 preserva somente o Padrão 09/26 com 8 operações.");
