export const twinHost=document.getElementById('twin-root')
export const scope=twinHost.attachShadow({mode:'open'})
scope.innerHTML='<style>'+__STYLES__+'</style><div class="shell">'+__TEMPLATE__+'</div>'
const focus=scope.getElementById('focusTwin')
function setFocus(active){
 document.body.classList.toggle('eap-sim-focus',active)
 focus.setAttribute('aria-pressed',String(active))
 focus.textContent=active?'Voltar ao EAP':'Ampliar'
}
focus.onclick=()=>setFocus(!document.body.classList.contains('eap-sim-focus'))
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!twinHost.hidden&&!scope.querySelector('dialog[open],.expanded,.touring'))setFocus(false)
},true)
twinHost.addEventListener('suspend',()=>setFocus(false))
