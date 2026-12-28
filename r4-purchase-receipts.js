(()=>{
'use strict';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let busy=false;
async function load(){
 if(busy||!window.MikaelHeistSession?.().key)return;
 const target=$('r4-receipt-list');if(!target)return;busy=true;
 try{const [d,w]=await Promise.all([window.MikaelHQApi('shop_receipt_list'),window.MikaelHQApi('world_snapshot_get')]),rows=d.receipts||[],tickets=w.snapshot?.purchases||[];
 target.innerHTML=rows.length?'<div class="r4-receipts">'+rows.map(x=>'<div><strong>'+esc(x.title)+'</strong><small>'+esc(new Date(x.at).toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'}))+' · '+(x.status==='delivered'?'Inventory confirmed':'Purchase recorded')+'</small></div><b>'+esc(x.price)+' MB</b>').join('')+'</div>':'<p>No new shop receipts recorded yet.</p>';
 target.innerHTML+='<h4>Entertainment tickets</h4>'+ (tickets.length?'<div class="r4-receipts">'+tickets.slice().reverse().map(x=>'<div><strong>'+esc(x.title)+'</strong><small>'+esc(x.tier)+' · '+(x.status==='ready'?'Received on LizzyOS':x.status==='sent'?'Uploaded · awaiting receipt':'Waiting for media')+'</small></div><b>'+esc(x.price)+' MB</b>').join('')+'</div>':'<p>No tickets recorded.</p>');
 }catch(e){target.textContent='Shop receipts could not refresh: '+e.message}finally{busy=false}
}
function init(){const host=$('world');if(!host)return;const panel=document.createElement('details');panel.className='r4-receipt-panel';panel.innerHTML='<summary>Shop purchase receipts</summary><div id="r4-receipt-list">Ready to load</div>';host.append(panel);panel.addEventListener('toggle',()=>{if(panel.open)load()});setInterval(()=>{if(panel.open&&!document.hidden&&!host.classList.contains('hidden'))load()},30000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
