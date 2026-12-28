/* Girlfriend Era · TESTR / Test HQ only. Both sides share the TEST Worker. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),hq=!!$('hqSidebar'),ROLE=hq?'mikael':'lizzy';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legacyKey='lizzy_girlfriend_era_private_test_v1',deviceKey='lizzy_ge_device_r3',proposalKey='lizzy_ge_proposal_pending_r3',welcomeKey='lizzy_ge_welcome_seen_r3',seenKey='lizzy_ge_seen_memories_v1';
const uid=()=>crypto.randomUUID?.()||('ge_'+Date.now()+'_'+Math.random().toString(36).slice(2));
const localDay=()=>new Date(Date.now()+7200000).toISOString().slice(0,10);
const dateTime=v=>v?new Date(Date.parse(v)+7200000).toISOString().slice(0,16):'';
const utc=v=>v?v+':00+02:00':'';
const when=v=>v?new Date(v).toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg',dateStyle:'medium',timeStyle:'short'}):'';
const options=(k,items)=>items.map(([v,t])=>'<option value="'+esc(v)+'" '+(k===v?'selected':'')+'>'+esc(t)+'</option>').join('');
const snoozed=new Set();
let state=null,active=true,tab='archive',editing=null,eventEditing=null,templateKey='launch',busy=false,pollBusy=false,lastStatus='',connection='checking',currentOverlay=null,access='unregistered',reference='',devices=[],publicWelcome=false,requesting=false,composing=false,filter='all',archivePage=0,scheduleKind='',inviteLink='';
const readLocal=k=>{try{return localStorage.getItem(k)||''}catch{return ''}};
function deviceToken(create=false){let v=readLocal(deviceKey);if(!v&&create){if(!crypto.getRandomValues)throw Error('This browser cannot protect private memories.');v=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(deviceKey,v)}return v;}
const genericWelcome={id:'launch-r3-public',theme:'girlfriend',title:'Welcome to the Girlfriend Era',message:'A new chapter for Batman and Catwoman. ❤️',alfred:'Congratulations, Miss Lizzy. Master Mikael is officially your problem.'};

const themes=[['girlfriend','Girlfriend Era'],['celebration','Birthday celebration'],['holiday','National holiday'],['appreciation','Appreciation'],['gotham','Gotham']];
const names={mikael:'Batman',lizzy:'Catwoman'};
function base(){const raw=hq?(window.MikaelHQTestWorkerURL||$('testWorkerUrl')?.value||localStorage.getItem('mickyhq_test_worker_url_v1')):window.LIZZY_TELEGRAM_WORKER_URL;if(!raw)throw Error('Connect the separate TEST Worker first.');const u=new URL(raw,location.href);if(!['https:','http:'].includes(u.protocol))throw Error('Invalid TEST Worker URL.');u.pathname=u.pathname.replace(/\/girlfriend-era\/?$/,'/')||'/';u.search='';u.searchParams.set('action','girlfriend_era');u.hash='';return u}
const BUILD='GIRLFRIEND-ERA-R4';
async function decode(res){let x;try{x=JSON.parse(await res.text())}catch{throw Error('The TEST Worker returned non-JSON (old Worker or incorrect URL). Deploy TEST_Girlfriend_Era_Worker_R4.txt to the test Worker, then refresh.')}if(!res.ok||!x.success){const e=new Error(x.error||'TEST Worker request failed ('+res.status+').');e.status=res.status;throw e}return x}
async function checkWorker(){const x=await decode(await fetch(base(),{cache:'no-store'}));if(x.build!==BUILD||typeof x.active!=='boolean')throw Error('The TEST Worker is not running Girlfriend Era R4. Deploy the R4 Worker and refresh.');return x}
async function api(action,data={},id){const res=await fetch(base(),{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action,...data,opId:id,...(hq?{hqKey:window.MikaelHeistSession?.().key||$('hqKey')?.value||''}:{deviceToken:deviceToken()})})});return decode(res)}
const status=msg=>{lastStatus=msg||'';const e=$('ge-status');if(e)e.textContent=lastStatus};
function seenMemories(){try{return JSON.parse(localStorage.getItem(seenKey)||'[]')}catch{return []}}
function updateArchiveBadge(mark=false){if(hq||!state)return;const ids=(state.entries||[]).filter(e=>e.author==='mikael'&&e.visibility==='shared'&&(!e.releaseAt||Date.parse(e.releaseAt)<=Date.now())).map(e=>e.id);let seen=seenMemories();if(mark){seen=[...new Set([...seen,...ids])];localStorage.setItem(seenKey,JSON.stringify(seen))}const unread=ids.filter(id=>!seen.includes(id)).length;const b=$('ge-world-archive');if(b){b.setAttribute?.('aria-label','Our Butterfly Archive'+(unread?' · '+unread+' new memories':''));const caption=b.querySelector('.ge-caption');if(caption)caption.textContent=unread?'Our Butterfly Archive · '+unread+' new':'Our Butterfly Archive'}}
function setState(s){connection='ready';state=s;if(!hq)access='approved';active=!!s.active;if(!hq)window.LizzyR4Receipts?.flush?.();updateActive();updateArchiveBadge();decorate();maybeShow();}
function updateActive(){
 window.GirlfriendEra.official=active;
 if(hq)return;
 const icon=$('ge-world-archive');if(icon)icon.hidden=!active;
 const h=$('proposal')?.querySelector('h2');
 if(h)h.textContent='Will you be my boyfriend? ❤️';
}
function getRoot(){return hq?$('ge-hq-content'):$('ge-panel-content')}
function isOpen(){return hq?!$('girlfriend-era')?.classList.contains('hidden'):!!$('ge-panel')?.open}
function shell(){if(hq)return;const host=$('ge-our-world-mount');if(host&&!$('ge-world-archive')){const b=document.createElement('button');b.type='button';b.id='ge-world-archive';b.className='ge-world-archive';b.hidden=!active;b.innerHTML='<span aria-hidden="true">🦋</span><span class="ge-caption">Butterfly Archive</span>';b.onclick=()=>open('archive');host.append(b)}
 if(!$('ge-panel')){const d=document.createElement('dialog');d.id='ge-panel';d.className='ge-dialog';d.innerHTML='<div class="ge-dialog-inner"><header class="ge-top"><div><small>LIZZYOS</small><h2>Our little world</h2></div><button type="button" data-ge="close" aria-label="Close">✕</button></header><div id="ge-panel-content"></div></div>';document.body.append(d);d.addEventListener('click',handleClick);d.addEventListener('submit',handleSubmit);d.addEventListener('change',handleChange)}
}
async function redeemPrivateLink(){
 if(hq)return;
 const raw=new URLSearchParams(location.hash.slice(1)).get('ge-access');if(!raw)return;
 // Remove secret from visible URL immediately; keep only an in-memory retry.
 history.replaceState(null,'',location.pathname+location.search);
 try{deviceToken(true);const prior=await api('device_status');if(prior.access==='revoked'){localStorage.removeItem(deviceKey);deviceToken(true)}const a=await api('invite_redeem',{invite:raw,label:/iPhone|iPad/i.test(navigator.userAgent)?'iPhone / iPad':'Lizzy browser'});access=a.access;reference=a.reference||'';status('Private space connected.');}
 catch(e){status('Could not open private link. Open the original link again: '+e.message)}
}
async function requestAccess(){
 if(hq||requesting)return;requesting=true;
 try{
  deviceToken(true);const label=(/iPhone|iPad/i.test(navigator.userAgent)?'iPhone / iPad':/Android/i.test(navigator.userAgent)?'Android':'Browser');
  const old=readLocal(legacyKey);const a=old?await api('device_request',{label,lizzyKey:old}):await api('device_status');
  access=a.access;reference=a.reference||'';if(access==='approved'&&old)localStorage.removeItem(legacyKey);
 }catch(e){status(e.message)}finally{requesting=false}
}
async function syncLocalActions(){
 if(hq||access!=='approved')return;
 const pending=readLocal(proposalKey);
 if(pending&&pending!=='sent'){try{const r=await api('proposal_yes',{},pending);state=r;localStorage.setItem(proposalKey,'sent')}catch(e){status('Your response will sync when the connection returns.')}}
 if(readLocal(welcomeKey)==='seen'&&state?.events?.some(e=>e.id==='launch-r3')){
  try{const r=await api('welcome_seen',{},'welcome_'+reference);if(!r.requiresCustomWelcome){localStorage.setItem(welcomeKey,'synced');state=r}}catch{}
 }
}
async function refresh({renderNow=true,publicOnly=false}={}){
 if(pollBusy){if(renderNow||readLocal(proposalKey)&&readLocal(proposalKey)!=='sent')setTimeout(()=>{if(!pollBusy)refresh({renderNow,publicOnly})},250);return}pollBusy=true;const hadAccess=access;
 try{
  if(hq&&!(window.MikaelHeistSession?.().key||$('hqKey')?.value))return;
  const ps=await checkWorker();connection='ready';lastStatus='';active=true;publicWelcome=!!ps.welcome;updateActive();
  if(hq){state=await api('state');setState(state);devices=(await api('device_list')).devices||[];}
  else if(!publicOnly){
   // Request only when entering the archive, accepting the question or migrating a previously saved key.
   if(!deviceToken()&&(isOpen()||readLocal(legacyKey)||readLocal(proposalKey)&&readLocal(proposalKey)!=='sent'))await requestAccess();
   if(deviceToken()){
    const a=await api('device_status');access=a.access;reference=a.reference||'';
    if(access==='unregistered'&&(isOpen()||readLocal(proposalKey)&&readLocal(proposalKey)!=='sent'||readLocal(legacyKey)))await requestAccess();
   }
   if(access==='approved'){
    // Resolve local acknowledgments before showing a server-backed takeover.
    state=await api('state');await syncLocalActions();setState(state);window.renderPendingMickyDeposits?.();
   }else{state=null;}
  }
  if((renderNow||hadAccess!==access||(!hq&&isOpen()&&!composing&&!getRoot()?.querySelector('details[open],textarea:focus,input:focus')))&&isOpen())render();maybeShow();
 }catch(e){
  if(e.status===401&&!hq){state=null;access='unregistered';connection='ready';lastStatus='Open your private LizzyOS link to connect this browser.'}
  else{connection='error';lastStatus=e.status===401?'TEST HQ authentication failed. Lock HQ and sign in again.':e.message||'Could not connect to the TEST Worker.'}
  if((renderNow||hadAccess!==access)&&isOpen())render();
 }finally{pollBusy=false}
}
function acceptProposal(){
 if(hq)return;
 try{if(!readLocal(proposalKey))localStorage.setItem(proposalKey,uid());refresh({renderNow:false})}catch{console.warn('Relationship response could not be queued on this browser.')}
}

function open(t='archive'){if(!hq&&t==='archive'&&!$('ge-our-world-mount')){location.href='coop.html';return}tab=t;editing=null;if(!hq){shell();const d=$('ge-panel');if(!d.open)d.showModal()}render();refresh();}
const mediaInput=(old)=>'<label>Optional photo or voice note <input name="media" type="file" accept="image/jpeg,image/png,image/webp,image/gif,audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg,audio/aac,audio/x-m4a"></label>'+ (old?.mediaId?'<label class="ge-check"><input type="checkbox" name="removeMedia"> Remove previous attachment</label>':'')+'<small>Up to about 1.25 MB. No files are published until you save.</small>';
function mediaButton(e){return e.mediaId?'<button type="button" data-ge="media" data-id="'+esc(e.mediaId)+'">Open attachment</button><div data-media-slot="'+esc(e.mediaId)+'"></div>':''}
const field=(name,label,value='',type='text',extra='')=>'<label>'+esc(label)+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+extra+'></label>';
const area=(name,label,value='',max=4000)=>'<label>'+esc(label)+'<textarea name="'+name+'" rows="4" maxlength="'+max+'">'+esc(value)+'</textarea></label>';
const button=(action,label,extra='')=>'<button type="button" data-ge="'+action+'" '+extra+'>'+label+'</button>';
function nav(){const tabs=hq?[['archive','🦋 Butterfly Archive'],['takeovers','🎉 Takeovers'],['settings','⚙️ Settings']]:[['archive','🦋 Butterfly Archive'],['celebrations','🎉 Celebrations']];return '<nav class="ge-tabs">'+tabs.map(([k,v])=>button('tab',v,'data-tab="'+k+'" aria-pressed="'+(tab===k)+'"')).join('')+'</nav>'}
function accessPanel(){
 return '<div class="ge-card"><h3>Our private space</h3><p>Open the private LizzyOS link Micky shares with you. Your browser remembers it, so you only need to open it once.</p>'+button('refresh','Try again')+'</div>';
}
function render(){
 if(!hq&&tab==='archive'&&access==='approved'&&state&&isOpen())updateArchiveBadge(true);
 const host=getRoot();if(!host)return;
 const intro=hq?'<div class="ge-state"><strong>'+(connection==='error'?'TEST Worker disconnected':connection==='checking'?'Checking connection':'Girlfriend Era')+'</strong><span>'+esc(state?.startDate||'')+'</span></div>':'';
 let inner='';
 if(connection==='error')inner='<p>Could not connect to the separate TEST Worker. Check the R4 Worker deployment and refresh.</p>';
 else if(connection==='checking')inner='<p>Checking connection…</p>';
 else if(!hq&&access!=='approved')inner=accessPanel();
 else if(!state)inner='<p>Connecting to the test Worker…</p>';
 else if(tab==='archive')inner=archive();
 else if(tab==='settings'&&hq)inner=settings();
 else if(tab==='takeovers'&&hq)inner=takeovers();
 else if(tab==='celebrations')inner=celebrations();
 else inner=archive();
 host.innerHTML=intro+((connection==='ready'&&state&&(hq||access==='approved'))?nav():'')+'<div class="ge-status" id="ge-status" role="status">'+esc(lastStatus)+'</div>'+inner+(connection!=='ready'?'<footer class="ge-footer">'+button('refresh','Try again')+'</footer>':'');
}

function archive(){
 const entries=state.entries||[],own=entries.filter(e=>e.author===ROLE),shared=entries.filter(e=>e.visibility==='shared'&&(!e.releaseAt||Date.parse(e.releaseAt)<=Date.now()));
 const privateItems=own.filter(e=>!shared.includes(e)),e=editing?own.find(x=>x.id===editing):null,shown=shared.filter(x=>filter==='all'||x.author===filter).sort((a,b)=>String(b.date||b.createdAt).localeCompare(String(a.date||a.createdAt))||String(b.createdAt).localeCompare(String(a.createdAt)));const maxPage=Math.max(1,Math.ceil(shown.length/8));archivePage=Math.min(archivePage,maxPage-1);const page=shown.slice(archivePage*8,archivePage*8+8);
 const form=(composing||e)?'<form data-ge-form="entry_save" class="ge-form"><h4>'+(e?'Edit butterfly':'A little moment')+'</h4>'+area('body','Your memory',e?.body,6000)+mediaInput(e)+'<details '+(e?'open':'')+'><summary>More options</summary>'+field('title','Title (optional)',e?.title,'text','maxlength="160"')+field('date','Memory date',e?.date||localDay(),'date')+field('quote','Memorable quote',e?.quote,'text','maxlength="500"')+'<label>Visibility<select name="visibility">'+options(e?.visibility||'shared',[['shared','Share with '+names[ROLE==='lizzy'?'mikael':'lizzy']],['draft','Private draft']])+'</select></label>'+field('releaseAt','Optional scheduled release (SAST)',dateTime(e?.releaseAt),'datetime-local')+'</details><div class="ge-row"><button type="submit">Save butterfly</button>'+button('new','Cancel')+'</div></form>':'';
 return '<div class="ge-archive-head"><div><h3>Our Butterfly Archive</h3><p>Little moments worth keeping.</p></div>'+button('compose','+ Add butterfly')+'</div>'+form+
 '<nav class="ge-tabs ge-filters" aria-label="Filter memories">'+[['all','All'],['lizzy','From Lizzy'],['mikael','From Micky']].map(([k,l])=>button('filter',l,'data-filter="'+k+'" aria-pressed="'+(filter===k)+'"')).join('')+'</nav>'+
 (page.length?page.map(card).join(''):'<p class="ge-empty">No butterflies here yet.</p>')+(maxPage>1?'<div class="ge-page">'+button('archive-prev','Previous',archivePage===0?'disabled':'')+'<small>'+(archivePage+1)+' / '+maxPage+'</small>'+button('archive-next','Next',archivePage>=maxPage-1?'disabled':'')+'</div>':'')+
 (privateItems.length?'<details class="ge-card"><summary>Your drafts & scheduled memories ('+privateItems.length+')</summary>'+privateItems.map(card).join('')+'</details>':'')+relationshipHistory();
}
function card(e){
 const mine=e.author===ROLE,visible=e.visibility==='shared'&&(!e.releaseAt||Date.parse(e.releaseAt)<=Date.now()),replies=(state.replies||[]).filter(r=>r.entryId===e.id),rx=state.reactions?.[e.id]||{};
 return '<article class="ge-card ge-memory"><div class="ge-meta">🦋 '+(e.author==='mikael'?'Micky':'Lizzy')+' · '+esc(e.date||when(e.createdAt))+(visible?'':e.visibility==='draft'?' · Private draft':' · Scheduled '+when(e.releaseAt))+'</div><h4>'+esc(e.title)+'</h4><p class="ge-pre">'+esc(e.body)+'</p>'+(e.quote?'<blockquote>'+esc(e.quote)+'</blockquote>':'')+mediaButton(e)+
 (visible?'<div class="ge-memory-actions">'+button('react',rx[ROLE]?'♥':'♡','data-id="'+esc(e.id)+'" data-reacted="'+(!rx[ROLE])+'" aria-label="Love this butterfly" aria-pressed="'+!!rx[ROLE]+'"')+'<small>'+Object.values(rx).filter(Boolean).length+'</small></div><details class="ge-replies"><summary>Reply'+(replies.length?' · '+replies.length:'')+'</summary>'+replies.map(r=>'<p><strong>'+names[r.author]+':</strong> '+esc(r.body)+'</p>').join('')+'<form data-ge-form="reply" data-id="'+esc(e.id)+'"><label>Write a response<textarea name="body" rows="2" maxlength="2000" required></textarea></label><button type="submit">Share response</button></form></details>':'')+
 (mine?'<details class="ge-memory-tools"><summary>Manage</summary><div class="ge-row">'+button('edit','Edit','data-id="'+esc(e.id)+'"')+button('delete','Remove','data-id="'+esc(e.id)+'"')+'</div></details>':'')+'</article>';
}
function relationshipHistory(){
 const d=state.declaration,p=state.proposal;
 if(!d&&!p)return '';
 return '<details class="ge-card"><summary>Relationship memory</summary>'+(p?'<p>Catwoman answered “Yes” to the boyfriend question · '+esc(when(p.createdAt))+'</p>':'')+(d?'<p class="ge-pre">'+esc(d.message||'Will you be my boyfriend? ❤️')+'</p>'+(d.response?'<p class="ge-pre">'+esc(d.response.message)+'</p>':hq?'<form data-ge-form="boyfriend_reply">'+area('message','Reply to the previous declaration')+'<button type="submit">Send response</button></form>':'<p>Waiting for Batman’s response.</p>'):'')+'</details>';
}
function deviceSettings(){
 const approved=devices.filter(d=>d.status==='approved');
 return '<details class="ge-card" '+(!approved.length||inviteLink?'open':'')+'><summary>Private link & connected browsers</summary><p>For a new browser, create a private link and share it only with Lizzy. It expires in 24 hours and works once. Existing connected browsers need nothing.</p>'+button('invite','Create private link')+(inviteLink?'<p><input id="ge-invite" readonly value="'+esc(inviteLink)+'" aria-label="Private access link">'+button('copy-invite','Copy link')+'</p>':'')+approved.map(d=>'<div class="ge-row"><span>'+esc(d.label)+' · '+esc(when(d.approvedAt))+'</span>'+button('revoke-device','Remove','data-id="'+esc(d.id)+'"')+'</div>').join('')+'</details>';
}
function settings(){
 const c=state.settings||{},b=c.birthdays||{};
 return '<h3>Settings</h3><form class="ge-form" data-ge-form="settings"><h4>Special occasions</h4>'+field('startDate','Relationship start date (optional)',c.startDate||'','date','max="'+localDay()+'"')+field('lizzyBirthday','Lizzy birthday (MM-DD)',b.lizzy,'text','placeholder="MM-DD" maxlength="5"')+field('mikaelBirthday','Micky birthday (MM-DD)',b.mikael,'text','placeholder="MM-DD" maxlength="5"')+
 '<label class="ge-check"><input type="checkbox" name="monthly" '+(c.monthly?'checked':'')+'> Celebrate monthly anniversaries too</label><label class="ge-check"><input type="checkbox" name="holidays" '+(c.holidays?'checked':'')+'> Existing LizzyOS national holidays</label><label class="ge-check"><input type="checkbox" name="notify" '+(c.notify?'checked':'')+'> Telegram notifications</label><button type="submit">Save settings</button></form>'+deviceSettings()+'<details class="ge-card"><summary>Bank of Micky gifts</summary>'+bank()+'</details>';
}

function takeovers(){
 const c=state.settings||{},events=c.events||[],defaults=state.eventDefaults||{},catalog=state.holidayCatalog||[];
 const tmpl=c.templates?.[templateKey]||defaults[templateKey.split(':')[0]]||{},ev=events.find(x=>x.id===eventEditing)||{};
 const list=[['launch','Girlfriend Era'],['anniversary','Anniversary'],['birthday_lizzy','Lizzy’s birthday'],['birthday_mikael','Micky’s birthday'],['christmas','Christmas'],['valentines','Valentine’s Day'],['holiday','National holiday'],...catalog.map(x=>['holiday:'+x.id,x.title+' · '+x.date]),['custom','Custom surprise']];
 const statusFor=e=>state.views?.[e.id]?.shownAt?'Seen':e.cancelledAt?'Cancelled':!e.published?'Draft':Date.parse(e.startAt)>Date.now()?'Upcoming':Date.parse(e.endAt)<=Date.now()?'Missed / expired':'Ready for Lizzy';
 const quick=list.filter(([k])=>!k.includes(':')).map(([k,l])=>'<div class="ge-take-row"><strong>'+esc(l)+'</strong><div>'+button('schedule','Schedule','data-kind="'+k+'"')+button('send-now','Send now','data-kind="'+k+'" class="ge-primary"')+'</div></div>').join('');
 const holidayQuick=catalog.length?'<details class="ge-card"><summary>Specific national holiday</summary><label>Select holiday<select id="ge-holiday-quick">'+options('holiday:'+catalog[0].id,catalog.map(x=>['holiday:'+x.id,x.title+' · '+x.date]))+'</select></label><div class="ge-row">'+button('schedule','Schedule','data-holiday-quick data-kind="holiday:'+esc(catalog[0].id)+'"')+button('send-now','Send now','data-holiday-quick data-kind="holiday:'+esc(catalog[0].id)+'"')+'</div></details>':'';
 const schedule=scheduleKind?'<form class="ge-form" data-ge-form="event_quick"><h4>Schedule '+esc(list.find(x=>x[0]===scheduleKind)?.[1]||'takeover')+'</h4><input type="hidden" name="kind" value="'+esc(scheduleKind)+'">'+field('startAt','Date and time (SAST)',dateTime(new Date(Date.now()+3600000).toISOString()),'datetime-local','required')+'<small>Available for 48 hours after the scheduled time, even if Lizzy opens the OS later.</small><div class="ge-row"><button type="submit">Schedule</button>'+button('cancel-schedule','Cancel')+'</div></form>':'';
 return '<h3>Takeovers</h3><p>Send now, or schedule for later (SAST).</p>'+schedule+'<div class="ge-quick-grid">'+quick+'</div>'+holidayQuick+
 '<details class="ge-card" '+(eventEditing?'open':'')+'><summary>Custom message / edit schedule</summary><form class="ge-form" data-ge-form="event_save"><h4>'+(eventEditing?'Edit takeover':'Custom takeover')+'</h4>'+eventFields(ev)+field('startAt','Starts (SAST)',dateTime(ev.startAt||new Date(Date.now()+60000).toISOString()),'datetime-local','required')+field('endAt','Available until (SAST)',dateTime(ev.endAt||new Date(Date.now()+48*3600000).toISOString()),'datetime-local','required')+mediaInput(ev)+'<label class="ge-check"><input type="checkbox" name="draft" '+(eventEditing&&!ev.published?'checked':'')+'> Save as private draft instead</label><div class="ge-row"><button type="submit">Save takeover</button>'+button('preview','Preview')+(eventEditing?button('new-event','Cancel edit'):'')+'</div></form></details>'+
 '<details class="ge-card"><summary>Edit occasion templates / preview</summary><form class="ge-form" data-ge-form="template"><label>Occasion<select id="ge-template" name="kind">'+options(templateKey,list)+'</select></label>'+eventFields(tmpl)+mediaInput(tmpl)+'<div class="ge-row"><button type="submit">Save template</button>'+button('preview','Preview')+'</div></form></details>'+
 '<h4>Scheduled & sent</h4>'+(events.slice().reverse().map(e=>'<div class="ge-take-row"><div><strong>'+esc(e.title)+'</strong><small>'+esc(when(e.startAt))+' · '+statusFor(e)+'</small></div><div>'+button('edit-event','Edit','data-id="'+esc(e.id)+'"')+(e.published&&!state.views?.[e.id]?.shownAt?button('cancel-event','Cancel','data-id="'+esc(e.id)+'"'):'')+'</div></div>').join('')||'<p>No custom events yet.</p>')+
 '<details class="ge-card"><summary>Automatic occasions & delivery history</summary>'+((state.events||[]).filter(e=>!events.some(v=>v.id===e.id)).map(e=>'<div class="ge-take-row"><strong>'+esc(e.title)+'</strong>'+button('cancel-event','Cancel','data-id="'+esc(e.id)+'"')+'</div>').join(''))+Object.values(state.views||{}).map(v=>'<div class="ge-take-row"><strong>'+esc(v.event?.title)+'</strong><small>Seen '+esc(when(v.shownAt))+'</small></div>').join('')+'</details>';
}
function eventFields(e){return '<label>Theme<select name="theme">'+options(e.theme||'girlfriend',themes)+'</select></label>'+field('title','Headline',e.title,'text','required maxlength="160"')+area('message','Personal greeting',e.message)+field('alfred','Alfred’s commentary',e.alfred,'text','maxlength="500"')+field('headline','Daily Gobshite headline',e.headline,'text','maxlength="220"')+field('autoGiftMB','Optional one-time MB gift when displayed',e.autoGiftMB||0,'number','min="0" max="10000" step="1"')}
function bank(){return '<h3>Bank of Micky</h3><p>Issue an optional real claimable test MB voucher through the existing Bank of Micky, rather than changing the current balance directly.</p><form class="ge-form" data-ge-form="gift">'+field('occasion','Occasion','Girlfriend Era','text','required maxlength="120"')+field('amount','Gift amount (MB)','','number','required min="1" max="10000" step="1"')+'<button type="submit" '+(!active?'disabled':'')+'>Issue claimable deposit</button></form><h4>Issued gifts</h4>'+((state.settings.gifts||[]).map(x=>'<article class="ge-card"><strong>+'+x.amount+' MB · '+esc(x.occasion)+'</strong><p>'+esc(when(x.createdAt))+' · Bank voucher issued</p></article>').join('')||'<p>No gifts issued.</p>')}
function celebrations(){const a=Object.values(state.views||{}).sort((a,b)=>b.shownAt.localeCompare(a.shownAt));return '<h3>Our celebrations</h3><p>Revisit the occasions you have opened.</p>'+(a.map(v=>'<article class="ge-card"><h4>'+esc(v.event?.title)+'</h4><p class="ge-pre">'+esc(v.event?.message)+'</p><p>'+esc(when(v.shownAt))+'</p>'+mediaButton(v.event||{})+'</article>').join('')||'<p>No celebrations opened yet.</p>')}
async function readMedia(file){if(!file||!file.size)return '';if(file.size>1300000)throw Error('Attachment must be smaller than 1.25 MB.');return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Could not read attachment.'));r.readAsDataURL(file)})}
async function handleSubmit(ev){
 const f=ev.target.closest('[data-ge-form]');if(!f)return;ev.preventDefault();if(busy)return;
 const a=f.dataset.geForm,d=Object.fromEntries(new FormData(f)),id=f.dataset.opId||(f.dataset.opId=uid());busy=true;f.querySelectorAll('button').forEach(x=>x.disabled=true);
 try{
  if(a==='entry_save'){d.id=editing||undefined;d.releaseAt=utc(d.releaseAt);d.removeMedia=!!d.removeMedia;d.media=await readMedia(d.media);if(!hq&&d.visibility==='shared'&&!active)throw Error('Not active.')}
  if(a==='reply')d.id=f.dataset.id;
  if(a==='settings'){d.birthdays={lizzy:d.lizzyBirthday||'',mikael:d.mikaelBirthday||''};d.monthly=!!d.monthly;d.holidays=!!d.holidays;d.notify=!!d.notify}
  if(a==='template'||a==='event_save'){d.media=await readMedia(d.media);d.removeMedia=!!d.removeMedia;if(a==='event_save'){d.id=eventEditing||undefined;d.startAt=utc(d.startAt);d.endAt=utc(d.endAt);d.published=!d.draft}}
  if(a==='event_quick')d.startAt=utc(d.startAt);
  if(a==='gift'){if(!confirm('Issue '+d.amount+' MB as a TEST bank voucher?'))return}
  const result=await api(a,d,id);setState(result);editing=null;eventEditing=null;composing=false;scheduleKind='';status((a==='event_quick'?'Scheduled for '+when(d.startAt)+'. Lizzy will see it when she next opens the OS during its window.':'Saved.')+(result.telegram==='failed'?' Telegram delivery failed; data was saved.':''));render();
 }catch(e){status(e.message); /* keep inputs and same operation ID for retry */}
 finally{busy=false;f.querySelectorAll('button').forEach(x=>x.disabled=false)}
}
async function handleClick(ev){
 const b=ev.target.closest('[data-ge]');if(!b)return;const a=b.dataset.ge;try{
 if(a==='close'){$('ge-panel')?.close();maybeShow();return}
 if(a==='tab'){tab=b.dataset.tab;editing=null;composing=false;render();return}
 if(a==='compose'){editing=null;composing=true;render();getRoot()?.querySelector('textarea')?.focus();return}
 if(a==='filter'){filter=b.dataset.filter;archivePage=0;render();return}
 if(a==='archive-prev'||a==='archive-next'){archivePage=Math.max(0,archivePage+(a==='archive-next'?1:-1));render();getRoot()?.querySelector('.ge-archive-head')?.scrollIntoView({block:'start'});return}
 if(a==='react'){b.disabled=true;setState(await api('entry_react',{id:b.dataset.id,reacted:b.dataset.reacted==='true'},b.dataset.opId||(b.dataset.opId=uid())));render();return}
 if(a==='invite'){b.disabled=true;const x=await api('invite_create');inviteLink='https://mulaudzimikael73-maker.github.io/testr1/index.html#ge-access='+x.token;render();return}
 if(a==='copy-invite'){try{await navigator.clipboard.writeText(inviteLink);status('Private link copied.')}catch{$('ge-invite')?.select();status('Select and copy the private link.')}return}
 if(a==='schedule'){scheduleKind=b.dataset.kind;render();getRoot()?.querySelector('[data-ge-form="event_quick"]')?.scrollIntoView({block:'nearest'});return}
 if(a==='cancel-schedule'){scheduleKind='';render();return}
 if(a==='send-now'){if(busy)return;busy=true;b.disabled=true;try{setState(await api('event_quick',{kind:b.dataset.kind},b.dataset.opId||(b.dataset.opId=uid())));status('Sent. Ready for Lizzy when she opens the OS.');render()}finally{busy=false;b.disabled=false}return}

 if(a==='refresh'){await refresh();return}
 if(a==='request-access'){if(access==='revoked'){localStorage.removeItem(deviceKey);access='unregistered'}await requestAccess();await refresh();return}
 if(a==='approve-device'||a==='revoke-device'){if(!hq)return;if(!confirm(a==='approve-device'?'Approve the matching device reference?':'Remove private access from this device?'))return;const x=await api(a==='approve-device'?'device_approve':'device_revoke',{id:b.dataset.id});devices=x.devices||[];status('Device access updated.');render();return}
 if(a==='edit'){editing=b.dataset.id;render();getRoot()?.querySelector('[data-ge-form="entry_save"]')?.scrollIntoView({block:'start'});return}
 if(a==='new'){editing=null;composing=false;render();return}
 if(a==='edit-event'){eventEditing=b.dataset.id;render();getRoot()?.querySelector('[data-ge-form="event_save"]')?.scrollIntoView({block:'start'});return}
 if(a==='new-event'){eventEditing=null;render();return}
 if(a==='media'){b.disabled=true;const x=await api('media',{mediaId:b.dataset.id});const spot=b.nextElementSibling;putMedia(spot,x.data);b.disabled=false;return}
 if(a==='preview'){const f=b.closest('form'),d=Object.fromEntries(new FormData(f));let media=await readMedia(d.media);const old=f.dataset.geForm==='template'?state.settings.templates?.[templateKey]:state.settings.events.find(x=>x.id===eventEditing);if(!media&&!d.removeMedia&&old?.mediaId)media=(await api('media',{mediaId:old.mediaId})).data;showOverlay({...d,id:'preview'},true,media);return}
 if(a==='delete'||a==='cancel-event'){if(!confirm(a==='delete'?'Remove your memory?':'Cancel this takeover?'))return;b.disabled=true;setState(await api(a==='delete'?'entry_delete':'event_cancel',{id:b.dataset.id},b.dataset.opId||(b.dataset.opId=uid())));status('Saved.');render();return}
 }catch(e){status(e.message);b.disabled=false}
}
function handleChange(e){if(e.target.id==='ge-holiday-quick'){getRoot()?.querySelectorAll('[data-holiday-quick]').forEach(b=>b.dataset.kind=e.target.value);return}if(e.target.id==='ge-template'){templateKey=e.target.value;render();getRoot()?.querySelector('[data-ge-form=template]')?.closest('details')?.setAttribute('open','')}}
function putMedia(host,data){if(!host||!/^data:(image|audio)\//.test(data||''))return;host.replaceChildren();const node=document.createElement(data.startsWith('data:image/')?'img':'audio');node.src=data;if(node.tagName==='AUDIO')node.controls=true;else node.alt='Shared memory attachment';node.className='ge-media';host.append(node)}
function desktopVisible(){const d=$('desktopArea'),scene=$('secretEnding');return !!d&&!d.classList.contains('hidden')&&!!scene&&!scene.classList.contains('hidden')}
function maybeShow(){
 if(hq||connection!=='ready'||(!desktopVisible()&&(!$('opening')||$('opening').classList.contains('hidden')))||document.hidden||$('ge-panel')?.open||currentOverlay)return;
 if(access!=='approved'||!state){if(desktopVisible()&&publicWelcome&&!readLocal(welcomeKey)&&!snoozed.has(genericWelcome.id))showOverlay(genericWelcome,false,'',true);return;}
 const events=state.events||[];const event=events.find(e=>!state.views?.[e.id]?.shownAt&&!snoozed.has(e.id)&&(desktopVisible()||e.kind!=='launch'));if(event)showOverlay(event,false);
}

function showOverlay(e,preview=false,media='',localWelcome=false){
 if($('ge-takeover')?.open)return;
 const d=document.createElement('dialog');d.id='ge-takeover';d.className='ge-takeover ge-theme-'+(themes.some(t=>t[0]===e.theme)?e.theme:'girlfriend');
 d.innerHTML='<div class="ge-event"><small>'+(preview?'PRIVATE PREVIEW · TEST HQ':'A SPECIAL MESSAGE FROM THE PRESIDENTIAL OFFICE')+'</small><div class="ge-event-heart">'+(e.theme==='celebration'?'🎉':e.theme==='gotham'?'🦇':'💗')+'</div><h1>'+esc(e.title||'A little surprise')+'</h1><p class="ge-pre">'+esc(e.message)+'</p><div id="ge-event-media"></div>'+(e.mediaId&&!media?'<button type="button" id="ge-show-media">Open attachment</button>':'')+(e.autoGiftMB>0?'<p>🎁 '+esc(e.autoGiftMB)+' MB gift · Claim in Bank of Micky</p>':'')+(e.alfred?'<blockquote>Alfred: '+esc(e.alfred)+'</blockquote>':'')+'<button type="button" id="ge-dismiss">'+(preview?'Close preview':'Continue to LizzyOS')+'</button><p id="ge-overlay-status" role="status"></p></div>';
 document.body.append(d);if(!preview)currentOverlay=e;d.showModal();if(media)putMedia($('ge-event-media'),media);else if(e.mediaId&&!preview)api('media',{mediaId:e.mediaId}).then(x=>{if(d.open)putMedia($('ge-event-media'),x.data)}).catch(()=>{});
 $('ge-show-media')?.addEventListener('click',async()=>{try{putMedia($('ge-event-media'),(await api('media',{mediaId:e.mediaId})).data)}catch(err){$('ge-overlay-status').textContent=err.message}});
 const remove=()=>{d.close();d.remove();if(!preview)currentOverlay=null};
 let seenOp=uid(),dismissOp=uid(),seenPromise=Promise.resolve();
 if(!preview&&!localWelcome&&!document.hidden){seenPromise=api('view',{id:e.id},seenOp).then(x=>{setState(x);if(e.autoGiftMB>0)window.renderPendingMickyDeposits?.()}).catch(err=>{$('ge-overlay-status').textContent='Could not record display yet: '+err.message})}
 async function dismiss(){if(preview){remove();return}if(localWelcome){try{localStorage.setItem(welcomeKey,'seen')}catch{snoozed.add(e.id)}remove();refresh({renderNow:false});return}const btn=$('ge-dismiss');btn.disabled=true;try{await seenPromise;setState(await api('view',{id:e.id,dismiss:true},dismissOp));remove();maybeShow()}catch(err){snoozed.add(e.id);remove();status('Takeover closed locally; the dismissal could not sync.');maybeShow()}}
 $('ge-dismiss').onclick=dismiss;d.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()});
 d.addEventListener('close',()=>{d.remove();if(!preview)currentOverlay=null});
}
function decorate(){
 if(!active)return;
 const event=state?.events?.[0];
 if(hq){const host=$('mickynews');if(host){let el=$('ge-hq-newspaper');if(!event?.headline){el?.remove();return}if(!el){el=document.createElement('article');el.id='ge-hq-newspaper';el.className='ge-news';host.prepend(el)}el.innerHTML='<small>THE DAILY GOBSHITE · CURRENT TESTR HEADLINE</small><h2>'+esc(event.headline)+'</h2><p>'+esc(event.message)+'</p>';}return}
 for(const p of document.querySelectorAll('.newsPage')){const existing=p.querySelector('.ge-news');const headline=event?.headline;if(!headline){existing?.remove();continue}if(existing?.dataset.event===event.id&&existing?.textContent.includes(headline))continue;existing?.remove();const a=document.createElement('article');a.className='ge-news';a.dataset.event=event.id;a.innerHTML='<small>THE DAILY GOBSHITE · SPECIAL HEADLINE</small><h2>'+esc(headline)+'</h2><p>'+esc(event.message)+'</p>';(p.querySelector('.newsHeader')||p.firstElementChild)?.after(a)}
 const shelf=$('secretShelfPanel');if(shelf&&!shelf.querySelector('.ge-shelf-note')){const p=document.createElement('p');p.className='ge-shelf-note';p.textContent='The Girlfriend Era is here. Your shared memories are always free. ';const b=document.createElement('button');b.type='button';b.textContent='Open Our World';b.onclick=()=>{location.href='coop.html'};p.append(b);shelf.prepend(p)}
}
window.GirlfriendEra={official:true,open,refresh,decorate,acceptProposal};
function init(){shell();updateActive();if(hq){const host=$('ge-hq-content');host?.addEventListener('click',handleClick);host?.addEventListener('submit',handleSubmit);host?.addEventListener('change',handleChange);document.querySelectorAll('[data-view="mickynews"]').forEach(b=>b.addEventListener('click',()=>refresh({renderNow:false})));document.querySelectorAll('[data-view="girlfriend-era"]').forEach(b=>b.addEventListener('click',()=>{tab='archive';render();refresh()}));$('logoutBtn')?.addEventListener('click',()=>{state=null;devices=[];connection='checking';lastStatus='';if(host)host.replaceChildren()})}
 else{redeemPrivateLink().then(()=>refresh());document.addEventListener('click',()=>setTimeout(()=>{decorate();maybeShow()},100));window.addEventListener('focus',()=>refresh({renderNow:false}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh({renderNow:false})});let lastPoll=0;setInterval(()=>{if(!document.hidden&&(isOpen()&&access==='pending'||Date.now()-lastPoll>=15000)){lastPoll=Date.now();refresh({renderNow:isOpen()&&access!=='approved'})}},12000)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
