/* HQ R5: organise existing controls rather than replacing their handlers. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), all=(q,r=document)=>Array.from(r.querySelectorAll(q));
const off=(e,on)=>e?.classList.toggle('r5-off',!!on);
function watch(e,fn){if(!e)return;let pending=false;new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;fn()})}}).observe(e,{childList:true,subtree:true})}
function sections(root,items,resolve,initial,anchor){if(!root)return;let active=initial;const nav=document.createElement('nav');nav.className='r5-hq-tabs';nav.setAttribute('aria-label','View sections');
 const draw=()=>{const groups=resolve();const targets=new Set(Object.values(groups).flat().filter(Boolean));const show=new Set((groups[active]||[]).filter(Boolean));targets.forEach(e=>off(e,!show.has(e)));if(active==='receipts'){const panel=root.querySelector('.r4-receipt-panel');if(panel)panel.open=true}};
 for(const [id,label] of items){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.r5HqTab=id;b.onclick=()=>{active=id;all('button',nav).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()};b.setAttribute('aria-pressed',String(active===id));nav.append(b)}root.insertBefore(nav,anchor||root.firstChild);watch(root,draw);draw();
}
function setup(){
 const menu=$('hqFeatureNav');if(menu){const groups=[['Relationship',['girlfriend-era','letters','mood','mizzygram']],['Together',['gotham','chess','heist','catch','annoy']],['Management',['world','garden','taxes']],['University & newspaper',['lessons','university','tiny','mickynews']]];const buttons=all('button[data-view]',menu);for(const [title,ids] of groups){const group=document.createElement('div');group.className='r5-hq-group';const label=document.createElement('div');label.className='r5-hq-group-label';label.textContent=title;group.append(label);for(const id of ids){const b=buttons.find(x=>x.dataset.view===id);if(b)group.append(b)}menu.append(group)}}
 const mg=$('mizzygram');if(mg)sections(mg,[['feed','Feed'],['compose','Create post'],['events','Events']],()=>{const cards=all('.mgCols .mgCard',mg);return{compose:[cards[0]],events:[cards[1]],feed:[cards[2]]}},'feed',mg.querySelector('.mgCols'));
 const letters=$('letters');sections(letters,[['inbox','Letters'],['assistant','Assistant requests'],['requests','Presidential requests']],()=>({inbox:[$('lettersList')],assistant:[$('assistantHQRequests')],requests:[$('presidentialPart2HQ')]}),'inbox',letters?.querySelector('#assistantHQRequests'));
 const gotham=$('gotham');sections(gotham,[['computer','Batcomputer'],['comms','Communications'],['relationship','Relationship contract']],()=>({computer:[$('gothamHQMount')],comms:[$('gothamCommsHQMount')],relationship:[$('gothamRelationshipsHQMount')]}),'computer',gotham?.querySelector('#gothamHQMount'));
 const world=$('world');sections(world,[['market','Market'],['tickets','Tickets'],['receipts','Shop receipts']],()=>{const panels=all('.worldCols > .worldPanel',world);return{market:[panels[0]],tickets:[panels[1]],receipts:[world.querySelector('.r4-receipt-panel')]}},'market',world?.querySelector('.worldCols'));
 const taxes=$('taxes');sections(taxes,[['history','Tax history'],['issue','Issue a tax']],()=>{const cards=all(':scope > .card',taxes);return{issue:[cards[0]],history:[cards[1]]}},'history',taxes?.querySelector('.card'));
 const news=$('mickyNewsMount');if(news){const apply=()=>{const root=news.querySelector('.mickyNews')||news.firstElementChild;if(!root||root.querySelector('.r5-hq-tabs')||!root.querySelector('.mnEditionPanel'))return;sections(root,[['edition','Read edition'],['desk','Reader Desk'],['holidays','Holiday articles']],()=>({edition:[root.querySelector('.mnEditionPanel')],desk:[root.querySelector('#gobPart1Desk')],holidays:[root.querySelector('.mnBar'),root.querySelector('#mnArticleArea')]}),'edition',root.querySelector('#gobPart1Desk'))};watch(news,apply);apply()}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
