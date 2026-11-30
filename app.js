'use strict';
const $=id=>document.getElementById(id);
const KEYS={items:'st_items',logs:'st_history',reports:'st_reports',requests:'st_requests',theme:'st_theme',sound:'st_sound',settings:'st_settings'};
let items=read(KEYS.items,[]),logs=read(KEYS.logs,[]),reports=read(KEYS.reports,[]),requests=read(KEYS.requests,[]),mode='Guest',editingId=null,detectedChairCount=null,model=null,scanImage=null,detectedItemName=null,detectedCategory=null;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}}
function write(){localStorage.setItem(KEYS.items,JSON.stringify(items));localStorage.setItem(KEYS.logs,JSON.stringify(logs));localStorage.setItem(KEYS.reports,JSON.stringify(reports));localStorage.setItem(KEYS.requests,JSON.stringify(requests));render()}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function isAdmin(){return mode==='Admin'}
function adminOnly(){if(!isAdmin()){alert('This feature is available in Admin Mode.');return false}return true}
function log(message){logs.unshift({date:new Date().toLocaleString(),mode,message});logs=logs.slice(0,500)}
function startMode(next){mode=next;$('modeGate').classList.add('hidden');$('appMain').classList.remove('hidden');$('bottomNav').classList.remove('hidden');$('modeLabel').textContent=mode+' Mode';document.querySelectorAll('.adminOnly').forEach(el=>el.classList.toggle('hidden',!isAdmin()));nav('dashboard');render()}
$('guestMode').onclick=()=>startMode('Guest');$('adminMode').onclick=()=>{alert('Admin Mode has no password. Anyone with access to this app can select it.');startMode('Admin')};
function nav(id){if(!isAdmin()&&!['dashboard','inventory','requests','settings'].includes(id)){alert('Guest Mode is view-only.');return}document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$(id)?.classList.add('active');window.scrollTo(0,0);render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)nav(b.dataset.go)});
$('themeBtn').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem(KEYS.theme,document.body.classList.contains('dark')?'dark':'light');$('themeBtn').textContent=document.body.classList.contains('dark')?'☀️':'🌙'};
if(localStorage.getItem(KEYS.theme)==='dark'){document.body.classList.add('dark');$('themeBtn').textContent='☀️'}
let sound=localStorage.getItem(KEYS.sound)!=='off';function playClick(){const a=$('clickAudio');if(a&&sound){a.volume=Math.max(0,Math.min(1,(appSettings.volume??60)/100));a.currentTime=0;a.play().catch(()=>{})}}document.addEventListener('pointerdown',e=>{if(e.target.closest('button')&&!e.target.closest('#testSound'))playClick()});
function fillSelect(el,values,placeholder){el.innerHTML=`<option value="">${placeholder}</option>`+values.map(v=>`<option>${safe(v)}</option>`).join('')}
const itemCatalog={
 'ICT Equipment':['Desktop Computer','Laptop','Monitor','Keyboard','Mouse','Printer','Scanner','Router','Network Switch','Projector','Webcam','Headset','Speakers','Microphone','UPS','External Hard Drive','USB Flash Drive'],
 'Furniture':['Monoblock Chair','Wooden Chair','Student Desk','Teacher Table','Office Table','Office Chair','Filing Cabinet','Bookshelf','Storage Cabinet','Computer Table','Long Bench'],
 'Electrical Equipment':['Electric Fan','Wall Fan','Stand Fan','LED Bulb','Fluorescent Lamp','Extension Cord','Power Strip','Automatic Voltage Regulator (AVR)','Circuit Breaker','Emergency Light'],
 'Classroom Supplies':['Whiteboard','Blackboard','Whiteboard Marker','Board Eraser','Chalk','Stapler','Staple Wire','Bond Paper','Manila Paper','Folder','Ballpen','Pencil','Ruler','Scissors','Glue'],
 'Sports Equipment':['Basketball','Volleyball','Football','Badminton Racket','Shuttlecock','Volleyball Net','Badminton Net','Whistle','Sports Cone','Scoreboard'],
 'Cleaning Equipment':['Broom','Dustpan','Mop','Mop Bucket','Floor Brush','Toilet Brush','Trash Bin','Garbage Bag','Cleaning Cart','Water Pail','Squeegee'],
 'Maintenance Tools':['Hammer','Flat Screwdriver','Phillips Screwdriver','Screwdriver Set','Combination Pliers','Long Nose Pliers','Adjustable Wrench','Measuring Tape','Hacksaw','Hand Saw','Paintbrush','Paint Roller','Ladder','Toolbox','Utility Knife'],
 'Laboratory Equipment':['Microscope','Beaker','Test Tube','Test Tube Rack','Graduated Cylinder','Alcohol Lamp','Laboratory Goggles','Digital Weighing Scale','Thermometer'],
 'Library Resources':['Textbook','Reference Book','Dictionary','Encyclopedia','Story Book','Reading Module'],
 'Safety and First Aid':['First Aid Kit','Fire Extinguisher','Fire Blanket','Safety Goggles','Protective Gloves','Warning Sign','Emergency Whistle']
};
const category=$('category');
fillSelect(category,Object.keys(itemCatalog),'Choose equipment category');
$('category').onchange=()=>{const list=itemCatalog[$('category').value]||[];fillSelect($('specific'),list,list.length?'Choose specific item':'Choose a category first');$('specific').disabled=!list.length;$('itemName').value='';};
$('specific').onchange=()=>{$('itemName').value=$('specific').value};
$('itemForm').onsubmit=e=>{e.preventDefault();if(!adminOnly())return;const qty=Math.max(1,Number($('quantity').value)||1);const data={id:$('itemId').value.trim(),macro:$('category').value,micro:$('category').value,category:$('category').value,specific:$('specific').value,name:$('itemName').value.trim(),qty,available:qty,borrowed:0,repair:0,missing:0,condition:$('condition').value,location:$('location').value,responsible:$('responsible').value,remarks:$('remarks').value.trim(),updated:new Date().toISOString()};if(!data.id||!data.name)return;if(items.some(x=>x.id.toLowerCase()===data.id.toLowerCase()&&x.id!==editingId)){alert('That Item ID already exists.');return}if(editingId){const old=items.find(x=>x.id===editingId);if(old){Object.assign(old,data,{available:Math.max(0,qty-old.borrowed-old.repair-old.missing)});log('Edited '+data.name)}}else{items.push(data);log('Added '+data.name+' (quantity '+qty+')')}editingId=null;e.target.reset();$('quantity').value=1;$('category').value='';fillSelect($('specific'),[],'Choose a category first');$('specific').disabled=true;$('formTitle').textContent='Add Inventory Item';write();nav('inventory')};
function render(){const sum=k=>items.reduce((n,x)=>n+(Number(x[k])||0),0);$('pendingCount').textContent=requests.filter(r=>r.status==='Pending').length+' pending';fillBorrowItems();renderRequests();$('total').textContent=sum('qty');$('available').textContent=sum('available');$('borrowed').textContent=sum('borrowed');$('repair').textContent=sum('repair');$('missing').textContent=sum('missing');$('stockText').textContent=items.length?`${items.length} inventory record(s) saved`:'No inventory records yet';renderInventory();renderReports();renderHistory();fillReportItems()}
function renderInventory(){const q=($('search').value||'').toLowerCase();const visible=items.filter(x=>[x.id,x.name,x.macro,x.micro,x.specific,x.category,x.location].join(' ').toLowerCase().includes(q));$('inventoryList').innerHTML=visible.length?visible.map(x=>`<article class="item"><div class="itemTop"><div><div class="itemName">${safe(x.name)}</div><div class="meta">${safe(x.id)} · ${safe(x.category||x.macro||'School Equipment')} → ${safe(x.specific||x.name)}<br>${safe(x.location)} · ${safe(x.condition)}</div></div><span class="tag">Qty ${x.qty}</span></div><div class="meta">Available: <b>${x.available}</b> · Borrowed: <b>${x.borrowed}</b> · Repair: <b>${x.repair}</b> · Missing: <b>${x.missing}</b></div>${isAdmin()?`<div class="actions"><button data-act="borrow" data-id="${safe(x.id)}">Borrow 1</button><button data-act="return" data-id="${safe(x.id)}">Return 1</button><button data-act="repair" data-id="${safe(x.id)}">Send to Repair</button><button data-act="repairDone" data-id="${safe(x.id)}">Complete Repair</button><button data-act="missing" data-id="${safe(x.id)}">Mark Missing</button><button data-act="found" data-id="${safe(x.id)}">Mark Found</button><button data-act="edit" data-id="${safe(x.id)}">Edit</button><button data-act="delete" data-id="${safe(x.id)}">Delete</button></div>`:''}</article>`).join(''):'<div class="empty">No matching inventory items.</div>'}
$('search').oninput=renderInventory;
$('inventoryList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b||!adminOnly())return;const x=items.find(i=>i.id===b.dataset.id);if(!x)return;const act=b.dataset.act;if(act==='borrow'){if(x.available<1){alert('No available stock.');return}x.available--;x.borrowed++;log('Borrowed 1 '+x.name)}else if(act==='return'){if(x.borrowed<1){alert('No borrowed stock to return.');return}x.borrowed--;x.available++;log('Returned 1 '+x.name)}else if(act==='repair'){if(x.available<1){alert('No available item to send for repair.');return}x.available--;x.repair++;log('Sent 1 '+x.name+' for repair')}else if(act==='repairDone'){if(x.repair<1){alert('No items currently recorded for repair.');return}x.repair--;x.available++;log('Completed repair for 1 '+x.name)}else if(act==='missing'){if(x.available<1){alert('No available item to mark missing.');return}x.available--;x.missing++;log('Marked 1 '+x.name+' missing')}else if(act==='found'){if(x.missing<1){alert('No missing item to mark found.');return}x.missing--;x.available++;log('Marked 1 '+x.name+' found')}else if(act==='delete'){if(!confirm('Delete this inventory record?'))return;items=items.filter(i=>i!==x);log('Deleted '+x.name)}else if(act==='edit'){editingId=x.id;$('formTitle').textContent='Edit Inventory Item';$('itemId').value=x.id;const savedName=x.specific||x.name||'';const inferredCategory=x.category||Object.keys(itemCatalog).find(k=>itemCatalog[k].includes(savedName))|| (itemCatalog[x.macro]?x.macro:'ICT Equipment');$('category').value=inferredCategory;$('category').dispatchEvent(new Event('change'));$('specific').value=savedName;$('itemName').value=x.name;$('quantity').value=x.qty;$('condition').value=x.condition;$('location').value=x.location;$('responsible').value=x.responsible;$('remarks').value=x.remarks||'';nav('add');return}write()};
function fillReportItems(){$('reportItem').innerHTML='<option value="">Choose item</option>'+items.map(x=>`<option value="${safe(x.id)}">${safe(x.name)} (${safe(x.id)})</option>`).join('')}
$('reportForm').onsubmit=e=>{e.preventDefault();if(!adminOnly())return;reports.unshift({item:$('reportItem').value,text:$('reportText').value.trim(),date:new Date().toLocaleString()});log('Created an inventory report');$('reportText').value='';write()};
function renderReports(){$('reportsList').innerHTML=reports.length?reports.map(r=>`<div class="report"><b>${safe(items.find(x=>x.id===r.item)?.name||r.item||'General report')}</b><div class="meta">${safe(r.date)}</div>${safe(r.text)}</div>`).join(''):'<div class="empty">No reports yet.</div>'}
function renderHistory(){$('historyList').innerHTML=logs.length?logs.slice(0,100).map(l=>`<div class="history"><b>${safe(l.date||'')}</b><div>${safe(l.message||l)}</div><small>${safe(l.mode||'')}</small></div>`).join(''):'<div class="empty">No transactions recorded yet.</div>'}
$('backupBtn').onclick=()=>{if(!adminOnly())return;download('SchoolTrack-EAPIHS-Backup.json',JSON.stringify({items,reports,logs,requests,version:3},null,2),'application/json')};
function download(name,content,type){const a=document.createElement('a');const u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('restoreFile').onchange=e=>{if(!adminOnly()){e.target.value='';return}const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(!Array.isArray(d.items)||!Array.isArray(d.logs)||!Array.isArray(d.reports))throw Error('bad');if(!confirm('Replace current inventory, reports, and history with this backup?'))return;items=d.items;logs=d.logs;reports=d.reports;requests=Array.isArray(d.requests)?d.requests:[];write();alert('Backup restored.')}catch{alert('This backup file is invalid. No data was changed.')}finally{e.target.value=''}};reader.readAsText(f)};
$('csvBtn').onclick=()=>{if(!adminOnly())return;const rows=[['Item ID','Item Name','Category','Specific','Quantity','Available','Borrowed','Repair','Missing','Condition','Location','Responsible'],...items.map(x=>[x.id,x.name,x.category||x.macro,x.specific,x.qty,x.available,x.borrowed,x.repair,x.missing,x.condition,x.location,x.responsible])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Inventory.csv',csv,'text/csv')};
$('clearBtn').onclick=()=>{if(!adminOnly())return;if(confirm('Delete ALL inventory, reports, requests, loan records, repair records, and history from this device?')){items=[];reports=[];requests=[];logs=[];borrowRecords=[];repairRecords=[];write()}};
// Multi-item photo scanner. COCO-SSD can detect only its supported everyday object classes;
// item names are mapped to those classes and are never presented as universal recognition.
const scanMap={
 'Furniture':{'Monoblock Chair':'chair','Wooden Chair':'chair','Office Chair':'chair'},
 'ICT Equipment':{'Laptop':'laptop','Keyboard':'keyboard','Mouse':'mouse','Monitor / TV Screen':'tv','Remote Control':'remote'},
 'Sports Equipment':{'Basketball':'sports ball','Volleyball':'sports ball','Football':'sports ball','Badminton Racket':'tennis racket','Baseball Bat':'baseball bat'},
 'Classroom Supplies':{'Textbook':'book','Reference Book':'book','Dictionary':'book','Scissors':'scissors','Wall Clock':'clock','Drinking Cup':'cup','Bowl':'bowl','School Backpack':'backpack','Water Bottle':'bottle'},
 'Library Resources':{'Textbook':'book','Reference Book':'book','Dictionary':'book','Story Book':'book'},
 'Safety and First Aid':{}
};
fillSelect($('scanCategory'),Object.keys(scanMap),'Choose category');
$('scanCategory').onchange=()=>{const opts=scanMap[$('scanCategory').value]||{};fillSelect($('scanItem'),Object.keys(opts),'Choose supported item');$('scanItem').disabled=!Object.keys(opts).length;resetScan('Choose a specific item, then take or upload a photo.')};
$('scanItem').onchange=()=>resetScan('Ready to scan '+$('scanItem').value+'. Take or upload a clear photo.');
function resetScan(message){detectedChairCount=null;detectedItemName=null;detectedCategory=null;$('confirmScan').disabled=true;$('detectedCount').textContent='—';$('scanStatus').textContent=message;$('scanPreview').classList.add('hidden');$('scanPhoto').value=''}
$('scanPhoto').onchange=async e=>{
 if(!adminOnly())return;
 const file=e.target.files[0];if(!file)return;
 const categoryName=$('scanCategory').value,itemName=$('scanItem').value,targetClass=(scanMap[categoryName]||{})[itemName];
 if(!targetClass){$('scanStatus').textContent='Choose a supported category and item first.';return}
 const img=new Image();img.src=URL.createObjectURL(file);$('scanPreview').classList.remove('hidden');$('confirmScan').disabled=true;detectedChairCount=null;$('detectedCount').textContent='…';$('scanStatus').textContent='Loading image-recognition model and scanning. First use requires internet.';
 try{
  await img.decode();scanImage=img;const canvas=$('scanPreview'),ctx=canvas.getContext('2d');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;ctx.drawImage(img,0,0);
  if(!window.cocoSsd||!window.tf)throw Error('Scanner libraries are unavailable. Check internet and reload the app.');
  if(!model){await tf.ready();model=await cocoSsd.load({base:'lite_mobilenet_v2'})}
  const predictions=await model.detect(img);
  const hits=predictions.filter(p=>p.class===targetClass&&p.score>=0.40);
  hits.forEach((p,i)=>{const [x,y,w,h]=p.bbox;ctx.lineWidth=Math.max(3,canvas.width/250);ctx.strokeStyle='#00a65a';ctx.strokeRect(x,y,w,h);ctx.fillStyle='#00a65a';ctx.font=`bold ${Math.max(16,canvas.width/45)}px Arial`;ctx.fillText(`${itemName} ${Math.round(p.score*100)}%`,x,Math.max(22,y-5))});
  detectedChairCount=hits.length;detectedItemName=itemName;detectedCategory=categoryName;$('detectedCount').textContent=String(hits.length);
  $('scanStatus').textContent=hits.length?`Detected ${hits.length} possible ${itemName}(s). Green boxes show model detections. Please inspect the photo; the model recognizes the general class “${targetClass}” and cannot verify the exact school-item subtype.`:`No ${itemName} objects were confidently detected. Try a clearer, brighter photo with less overlap.`;
  $('confirmScan').disabled=hits.length===0;
 }catch(err){$('scanStatus').textContent=err.message||'Could not scan this photo. Try again with a clearer image and internet connection.';$('detectedCount').textContent='—'}finally{URL.revokeObjectURL(img.src)}
};
$('confirmScan').onclick=()=>{
 if(!adminOnly()||!detectedChairCount||!detectedItemName)return;
 const name=detectedItemName,categoryName=detectedCategory,location=$('scanLocation').value,count=detectedChairCount;
 const existing=items.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.location===location);
 if(existing){existing.qty+=count;existing.available+=count;existing.updated=new Date().toISOString();log(`Scanner confirmed: added ${count} ${name}(s) to ${location}; new quantity ${existing.qty}`)}
 else{const id='SCAN-'+Date.now().toString().slice(-7);items.push({id,name,macro:categoryName,micro:categoryName,category:categoryName,specific:name,qty:count,available:count,borrowed:0,repair:0,missing:0,condition:'Working',location,responsible:'Property Custodian',remarks:'Added from photo scanner; general object class detection confirmed by administrator.',updated:new Date().toISOString()});log(`Scanner confirmed: created ${name} inventory record with quantity ${count}`)}
 write();$('scanStatus').textContent=`Saved ${count} ${name}(s) to inventory. Review the updated total on the Inventory page.`;$('confirmScan').disabled=true;detectedChairCount=null;$('detectedCount').textContent='Saved';
};

// Local item request workflow. Requests remain on this device/browser; no cross-device delivery.
$('requestForm').onsubmit=e=>{e.preventDefault();const r={id:'REQ-'+Date.now(),type:'Request',name:$('requesterName').value.trim(),item:$('requestItem').value.trim(),qty:Math.max(1,Number($('requestQty').value)||1),purpose:$('requestPurpose').value.trim(),date:new Date().toLocaleString(),status:'Pending'};if(!r.name||!r.item||!r.purpose)return;requests.unshift(r);log('Submitted request for '+r.item);e.target.reset();$('requestQty').value=1;write();alert('Request saved on this device.');};
function fillBorrowItems(){const el=$('borrowItem');if(!el)return;const previous=el.value;el.innerHTML='<option value="">Choose an available item</option>'+items.filter(x=>Number(x.available)>0).map(x=>`<option value="${safe(x.id)}">${safe(x.name)} — ${safe(x.location)} (Available: ${Number(x.available)||0})</option>`).join('');if(items.some(x=>x.id===previous&&Number(x.available)>0))el.value=previous;}
$('borrowForm').onsubmit=e=>{e.preventDefault();const item=items.find(x=>x.id===$('borrowItem').value);const qty=Math.max(1,Number($('borrowQty').value)||1);if(!item||qty>Number(item.available)){alert('The selected item does not have enough available stock.');return}const r={id:'BOR-'+Date.now(),type:'Borrow',name:$('borrowerName').value.trim(),itemId:item.id,item:item.name,qty,purpose:$('borrowPurpose').value.trim(),date:new Date().toLocaleString(),status:'Pending'};if(!r.name||!r.purpose)return;requests.unshift(r);log('Submitted borrowing request for '+r.item+' (quantity '+qty+')');e.target.reset();$('borrowQty').value=1;write();alert('Borrowing request submitted. Stock will change only after Admin approval.');};
function renderRequests(){const host=$('requestsList');if(!host)return;host.innerHTML=requests.length?requests.map(r=>'<article class="item"><div class="itemTop"><div><div class="itemName">'+safe(r.item)+'</div><div class="meta">'+safe(r.type||'Request')+' · '+safe(r.name)+' · Qty '+safe(r.qty)+'<br>'+safe(r.date)+'</div></div><span class="tag">'+safe(r.status)+'</span></div><div class="meta">'+safe(r.purpose)+'</div>'+(isAdmin()&&r.status==='Pending'?'<div class="actions"><button data-request="approve" data-id="'+safe(r.id)+'">Approve</button><button data-request="reject" data-id="'+safe(r.id)+'">Reject</button></div>':'')+(isAdmin()?'<div class="actions"><button data-request="delete" data-id="'+safe(r.id)+'">Delete</button></div>':'')+'</article>').join(''):'<div class="empty">No borrowing or item requests yet.</div>';}

$('requestsList').onclick=e=>{const b=e.target.closest('[data-request]');if(!b||!adminOnly())return;const r=requests.find(x=>x.id===b.dataset.id);if(!r)return;const action=b.dataset.request;if(action==='approve'){if(r.type==='Borrow'){const item=items.find(x=>x.id===r.itemId);if(!item||Number(item.available)<Number(r.qty)){alert('Cannot approve: the inventory does not have enough available stock.');return}item.available-=Number(r.qty);item.borrowed=(Number(item.borrowed)||0)+Number(r.qty);log('Approved borrowing: '+r.name+' borrowed '+r.qty+' '+r.item);r.status='Approved';r.approvedDate=new Date().toLocaleString();}else{r.status='Approved';log('Approved item request for '+r.item)}}else if(action==='reject'){r.status='Rejected';log('Rejected '+String(r.type||'item')+' request for '+r.item)}else if(action==='delete'){if(!confirm('Delete this request?'))return;requests=requests.filter(x=>x!==r);log('Deleted request for '+r.item)}write();};

// Persistent appearance, language preference, and sound controls.
const defaultSettings={textSize:'16px',color:'default',language:'en',display:'system',volume:60};let appSettings={...defaultSettings,...read(KEYS.settings,{})};
function applySettings(){document.documentElement.style.setProperty('--app-font-size',appSettings.textSize);document.body.dataset.palette=appSettings.color;document.body.classList.toggle('dark',appSettings.display==='dark'||(appSettings.display==='system'&&localStorage.getItem(KEYS.theme)==='dark'));sound=localStorage.getItem(KEYS.sound)!=='off';$('themeBtn').textContent=document.body.classList.contains('dark')?'☀️':'🌙';if($('textSize')){$('textSize').value=appSettings.textSize;$('appColor').value=appSettings.color;$('appLanguage').value=appSettings.language;$('displayMode').value=appSettings.display;$('soundSetting').value=sound?'on':'off';$('soundVolume').value=appSettings.volume;$('soundVolumeValue').textContent=appSettings.volume+'%';}}
$('settingsBtn').onclick=()=>nav('settings');$('soundVolume').oninput=()=>{$('soundVolumeValue').textContent=$('soundVolume').value+'%';appSettings.volume=Number($('soundVolume').value);localStorage.setItem(KEYS.settings,JSON.stringify(appSettings))};$('testSound').onclick=()=>playClick();$('saveSettings').onclick=()=>{appSettings={textSize:$('textSize').value,color:$('appColor').value,language:$('appLanguage').value,display:$('displayMode').value,volume:Number($('soundVolume').value)};localStorage.setItem(KEYS.settings,JSON.stringify(appSettings));localStorage.setItem(KEYS.sound,$('soundSetting').value);localStorage.setItem(KEYS.theme,appSettings.display==='dark'?'dark':'light');applySettings();$('soundVolumeValue').textContent=appSettings.volume+'%';alert('Settings saved on this device.');};
applySettings();

// Keep app usable if TensorFlow scripts are blocked; scanning will display a clear error rather than pretend to count.
render();
window.addEventListener('load',()=>setTimeout(()=>$('loadingScreen')?.classList.add('loaded'),850));


/* SCHOOLTRACK EAPIHS — ENHANCED WORKFLOWS (v9) */
const EXTRA_KEYS={borrowings:'st_borrowings',repairs:'st_repairs'};
let borrowRecords=Array.isArray(read(EXTRA_KEYS.borrowings,[]))?read(EXTRA_KEYS.borrowings,[]):[],repairRecords=Array.isArray(read(EXTRA_KEYS.repairs,[]))?read(EXTRA_KEYS.repairs,[]):[];
let scanFinalCount=0,scanFinalName='',scanFinalCategory='',scanFinalClass='',scanImageCount=0;
const originalWrite=write,originalRender=render;
function persistExtra(){localStorage.setItem(EXTRA_KEYS.borrowings,JSON.stringify(borrowRecords));localStorage.setItem(EXTRA_KEYS.repairs,JSON.stringify(repairRecords));}
write=function(){persistExtra();originalWrite();renderEnhanced();};
render=function(){originalRender();renderEnhanced();};
function todayISO(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function datePlusDays(days){const d=new Date();d.setDate(d.getDate()+days);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function isOverdue(rec){return Number(rec.outstandingQty)>0&&rec.dueDate&&rec.dueDate<todayISO();}
function activeBorrow(rec){return Number(rec.outstandingQty)>0;}
function escDate(value){if(!value)return '—';const d=new Date(value+'T00:00:00');return Number.isNaN(d.getTime())?safe(value):d.toLocaleDateString();}
function makeBorrowRecord({item,borrower,qty,purpose,dueDate,source}){
 const now=new Date();const rec={id:'LOAN-'+now.getTime().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,5).toUpperCase(),itemId:item.id,item:item.name,location:item.location,borrower,issuedQty:qty,outstandingQty:qty,returnedQty:0,purpose:purpose||'',borrowDate:todayISO(),borrowedAt:now.toISOString(),dueDate:dueDate||datePlusDays(7),status:'Borrowed',returns:[],source:source||'Admin'};
 borrowRecords.unshift(rec);return rec;
}
function returnBorrowUnits(rec,qty,note=''){
 const item=items.find(x=>x.id===rec.itemId);if(!item)throw Error('Linked inventory item no longer exists.');
 if(!Number.isInteger(qty)||qty<1||qty>Number(rec.outstandingQty))throw Error('Return quantity must be between 1 and the outstanding quantity.');
 rec.outstandingQty-=qty;rec.returnedQty=(Number(rec.returnedQty)||0)+qty;rec.returns=Array.isArray(rec.returns)?rec.returns:[];
 rec.returns.unshift({date:new Date().toISOString(),dateLocal:new Date().toLocaleString(),qty,note});
 item.borrowed=Math.max(0,(Number(item.borrowed)||0)-qty);item.available=(Number(item.available)||0)+qty;
 rec.status=rec.outstandingQty===0?'Returned':'Partially Returned';rec.lastReturnAt=new Date().toISOString();
 log(`Returned ${qty} of ${rec.item} from ${rec.borrower}; ${rec.outstandingQty} still outstanding`);
}
function renderBorrowRecords(){
 const host=$('borrowRecordsList');if(!host)return;
 const q=($('borrowRecordSearch')?.value||'').toLowerCase();const filtered=borrowRecords.filter(r=>[r.id,r.item,r.itemId,r.borrower,r.status].join(' ').toLowerCase().includes(q));
 const active=borrowRecords.filter(activeBorrow),overdue=active.filter(isOverdue),completed=borrowRecords.filter(r=>!activeBorrow(r));
 $('activeBorrowCount').textContent=active.length;$('overdueBorrowCount').textContent=overdue.length;$('returnedBorrowCount').textContent=completed.length;
 host.innerHTML=filtered.length?filtered.map(r=>{const late=isOverdue(r);const remains=Number(r.outstandingQty)||0;return `<article class="item"><div class="itemTop"><div><div class="itemName">${safe(r.item)} <small>· ${safe(r.id)}</small></div><div class="meta">Borrower: <b>${safe(r.borrower)}</b><br>Item ID: ${safe(r.itemId)} · Location: ${safe(r.location||'—')}<br>Borrowed: ${escDate(r.borrowDate)} · Due: <b>${escDate(r.dueDate)}</b></div></div><span class="tag ${late?'statusOverdue':''}">${late?'OVERDUE':safe(r.status)}</span></div><div class="meta">Issued: <b>${r.issuedQty}</b> · Returned: <b>${r.returnedQty||0}</b> · Outstanding: <b>${remains}</b><br>Purpose: ${safe(r.purpose||'—')}</div>${(r.returns||[]).length?`<details><summary>Return history (${r.returns.length})</summary>${r.returns.map(t=>`<div class="history"><b>${safe(t.dateLocal||new Date(t.date).toLocaleString())}</b><div>Returned ${t.qty} unit(s) ${safe(t.note||'')}</div></div>`).join('')}</details>`:''}${isAdmin()&&remains>0?`<div class="actions"><button data-borrow-action="return" data-id="${safe(r.id)}">Record Return</button><button data-borrow-action="extend" data-id="${safe(r.id)}">Extend Due Date</button></div>`:''}</article>`;}).join(''):'<div class="empty">No borrowing records match this search.</div>';
}
function renderRepairs(){
 const host=$('repairsList');if(!host)return;const open=repairRecords.filter(r=>r.status==='In Repair'),closed=repairRecords.filter(r=>r.status==='Completed');
 $('openRepairCount').textContent=open.length;$('repairUnitCount').textContent=open.reduce((n,r)=>n+(Number(r.qtyOutstanding)||0),0);$('closedRepairCount').textContent=closed.length;
 host.innerHTML=repairRecords.length?repairRecords.map(r=>`<article class="item"><div class="itemTop"><div><div class="itemName">${safe(r.item)} <small>· ${safe(r.id)}</small></div><div class="meta">Item ID: ${safe(r.itemId)} · ${safe(r.location||'—')}<br>Reported: ${safe(r.openedAt)} · Quantity: ${r.qty}</div></div><span class="tag">${safe(r.status)}</span></div><div class="meta"><b>Issue:</b> ${safe(r.issue)}<br><b>Technician / Assigned to:</b> ${safe(r.technician||'Unassigned')}<br><b>Estimated / Actual Cost:</b> ${safe(r.cost||'Not recorded')}<br><b>Notes:</b> ${safe(r.notes||'—')}${r.completedAt?`<br><b>Completed:</b> ${safe(r.completedAt)}<br><b>Completion notes:</b> ${safe(r.completionNotes||'—')}`:''}</div>${isAdmin()&&r.status==='In Repair'?`<div class="actions"><button data-repair-action="complete" data-id="${safe(r.id)}">Mark Completed</button><button data-repair-action="update" data-id="${safe(r.id)}">Update Details</button></div>`:''}</article>`).join(''):'<div class="empty">No repair records yet. Use “Send to Repair” from an inventory item to start a record.</div>';
}
function renderEnhanced(){
 if(!$('borrowRecordsList'))return;
 renderBorrowRecords();renderRepairs();
 $('reportInventoryValue').textContent=items.reduce((n,x)=>n+(Number(x.qty)||0),0);
 $('reportOpenLoans').textContent=borrowRecords.filter(activeBorrow).length;
 $('reportOverdue').textContent=borrowRecords.filter(isOverdue).length;
 const hs=$('historySummary');if(hs)hs.innerHTML=`<strong>${logs.length} transaction(s) recorded</strong><span>${borrowRecords.length} individual loan record(s) · ${repairRecords.length} repair record(s) · Local device storage</span>`;
}
$('borrowRecordSearch')?.addEventListener('input',renderBorrowRecords);
$('historySearch')?.addEventListener('input',renderHistoryEnhanced);
function renderHistoryEnhanced(){
 const host=$('historyList');if(!host)return;const q=($('historySearch')?.value||'').toLowerCase();const filtered=logs.filter(l=>[l.date,l.message,l.mode].join(' ').toLowerCase().includes(q));
 host.innerHTML=filtered.length?filtered.slice(0,300).map(l=>`<div class="history"><b>${safe(l.date||'')}</b><div>${safe(l.message||l)}</div><small>${safe(l.mode||'')}</small></div>`).join(''):'<div class="empty">No transactions match this filter.</div>';
}
// Admin actions initiated directly from an inventory record create individual loan and repair records.
$('inventoryList').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const act=b.dataset.act;if(!['borrow','return','repair','repairDone'].includes(act))return;
 e.preventDefault();e.stopImmediatePropagation();if(!adminOnly())return;const item=items.find(x=>x.id===b.dataset.id);if(!item)return;
 if(act==='borrow'){
  if(Number(item.available)<1){alert('No available stock.');return;}
  const borrower=prompt('Borrower full name:');if(!borrower?.trim())return;
  const qty=Number(prompt(`Quantity to issue (available: ${item.available}):`,'1'));if(!Number.isInteger(qty)||qty<1||qty>Number(item.available)){alert('Enter a valid quantity within available stock.');return;}
  const due=prompt('Due date (YYYY-MM-DD):',datePlusDays(7));if(!due||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(due)){alert('Enter a valid due date.');return;}
  item.available-=qty;item.borrowed=(Number(item.borrowed)||0)+qty;const rec=makeBorrowRecord({item,borrower:borrower.trim(),qty,dueDate:due,source:'Direct Admin Checkout'});log(`Issued ${qty} ${item.name} to ${borrower.trim()} (record ${rec.id})`);write();return;
 }
 if(act==='return'){
  const matches=borrowRecords.filter(r=>r.itemId===item.id&&activeBorrow(r));if(!matches.length){alert('No open individual borrowing record exists for this item.');return;}
  let rec=matches[0];if(matches.length>1){const choice=prompt('Enter the borrowing record ID to return (oldest shown first):\n'+matches.map(r=>`${r.id} — ${r.borrower} — outstanding ${r.outstandingQty}`).join('\n'),rec.id);if(!choice)return;rec=matches.find(r=>r.id===choice.trim());if(!rec){alert('Borrowing record not found.');return;}}
  const qty=Number(prompt(`Units being returned (outstanding: ${rec.outstandingQty}):`,'1'));if(!Number.isInteger(qty)||qty<1||qty>Number(rec.outstandingQty)){alert('Enter a valid return quantity.');return;}returnBorrowUnits(rec,qty,prompt('Return condition / notes (optional):','')||'');write();return;
 }
 if(act==='repair'){
  if(Number(item.available)<1){alert('No available units to send for repair.');return;}
  const qty=Number(prompt(`Quantity to send for repair (available: ${item.available}):`,'1'));if(!Number.isInteger(qty)||qty<1||qty>Number(item.available)){alert('Enter a valid quantity.');return;}
  const issue=prompt('Describe the fault or repair needed:');if(!issue?.trim())return;
  const technician=prompt('Assigned technician / office (optional):','Property Custodian')||'';const cost=prompt('Estimated repair cost (optional):','')||'';const notes=prompt('Additional notes (optional):','')||'';
  item.available-=qty;item.repair=(Number(item.repair)||0)+qty;repairRecords.unshift({id:'REP-'+Date.now().toString(36).toUpperCase(),itemId:item.id,item:item.name,location:item.location,qty,qtyOutstanding:qty,issue:issue.trim(),technician,cost,notes,status:'In Repair',openedAt:new Date().toLocaleString(),completedAt:'',completionNotes:''});log(`Sent ${qty} ${item.name} to repair; ${issue.trim()}`);write();return;
 }
 if(act==='repairDone'){
  const rec=repairRecords.find(r=>r.itemId===item.id&&r.status==='In Repair');if(!rec){alert('No active repair record found. Use the Repairs page to review records.');return;}
  completeRepair(rec,prompt('Completion notes (optional):','')||'');write();return;
 }
},true);
function completeRepair(rec,notes){const item=items.find(x=>x.id===rec.itemId);if(!item)throw Error('Linked inventory item no longer exists.');const qty=Number(rec.qtyOutstanding)||0;if(qty<1)return;item.repair=Math.max(0,(Number(item.repair)||0)-qty);item.available=(Number(item.available)||0)+qty;rec.qtyOutstanding=0;rec.status='Completed';rec.completedAt=new Date().toLocaleString();rec.completionNotes=notes;log(`Repair completed for ${qty} ${rec.item} (record ${rec.id})`);}
$('repairsList')?.addEventListener('click',e=>{const b=e.target.closest('[data-repair-action]');if(!b||!adminOnly())return;const rec=repairRecords.find(r=>r.id===b.dataset.id);if(!rec)return;if(b.dataset.repairAction==='complete'){const notes=prompt('Completion notes (optional):','')||'';completeRepair(rec,notes);write();}else if(b.dataset.repairAction==='update'){rec.technician=prompt('Technician / assigned office:',rec.technician||'')??rec.technician;rec.cost=prompt('Estimated / actual cost:',rec.cost||'')??rec.cost;rec.notes=prompt('Repair notes:',rec.notes||'')??rec.notes;log(`Updated repair details for ${rec.item} (${rec.id})`);write();}});
$('borrowRecordsList')?.addEventListener('click',e=>{const b=e.target.closest('[data-borrow-action]');if(!b||!adminOnly())return;const rec=borrowRecords.find(r=>r.id===b.dataset.id);if(!rec)return;if(b.dataset.borrowAction==='return'){const qty=Number(prompt(`Return quantity (outstanding: ${rec.outstandingQty}):`,'1'));if(!Number.isInteger(qty)||qty<1||qty>Number(rec.outstandingQty)){alert('Enter a valid return quantity.');return;}returnBorrowUnits(rec,qty,prompt('Return notes / condition (optional):','')||'');write();}else if(b.dataset.borrowAction==='extend'){const due=prompt('New due date (YYYY-MM-DD):',rec.dueDate||datePlusDays(7));if(due&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(due)){rec.dueDate=due;log(`Extended due date for ${rec.item}, borrower ${rec.borrower}, to ${due}`);write();}else if(due)alert('Enter a valid date in YYYY-MM-DD format.');}});
// Borrowing request form accepts a due date and retains individual loan information after approval.
if($('borrowForm')&&!$('borrowDueDate')){const lab=document.createElement('label');lab.innerHTML='Expected Return Date<input id="borrowDueDate" type="date" min="'+todayISO()+'" value="'+datePlusDays(7)+'" required>';const submit=$('borrowForm').querySelector('button[type="submit"]');$('borrowForm').insertBefore(lab,submit);}
$('borrowForm').onsubmit=e=>{e.preventDefault();const item=items.find(x=>x.id===$('borrowItem').value);const qty=Math.max(1,Number($('borrowQty').value)||1);if(!item||qty>Number(item.available)){alert('The selected item does not have enough available stock.');return;}const r={id:'BOR-'+Date.now(),type:'Borrow',name:$('borrowerName').value.trim(),itemId:item.id,item:item.name,qty,purpose:$('borrowPurpose').value.trim(),date:new Date().toLocaleString(),dueDate:$('borrowDueDate').value||datePlusDays(7),status:'Pending'};if(!r.name||!r.purpose)return;requests.unshift(r);log('Submitted borrowing request for '+r.item+' (quantity '+qty+')');e.target.reset();$('borrowQty').value=1;$('borrowDueDate').value=datePlusDays(7);write();alert('Borrowing request submitted. Stock changes only after Admin approval.');};
// Intercept approval to create a per-borrower record instead of only changing stock totals.
$('requestsList').addEventListener('click',e=>{const b=e.target.closest('[data-request="approve"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(!adminOnly())return;const r=requests.find(x=>x.id===b.dataset.id);if(!r)return;if(r.type==='Borrow'){
 const item=items.find(x=>x.id===r.itemId);if(!item||Number(item.available)<Number(r.qty)){alert('Cannot approve: inventory does not have enough available stock.');return;}
 item.available-=Number(r.qty);item.borrowed=(Number(item.borrowed)||0)+Number(r.qty);const rec=makeBorrowRecord({item,borrower:r.name,qty:Number(r.qty),purpose:r.purpose,dueDate:r.dueDate||datePlusDays(7),source:'Approved Request'});r.status='Approved';r.approvedDate=new Date().toLocaleString();r.borrowRecordId=rec.id;log(`Approved loan ${rec.id}: ${r.name} borrowed ${r.qty} ${r.item}; due ${rec.dueDate}`);
 }else{r.status='Approved';r.approvedDate=new Date().toLocaleString();log('Approved item request for '+r.item);}write();},true);
// Multi-photo scanner: each selected image is analyzed; total remains editable and is never saved without Admin confirmation.
function resetEnhancedScan(message='Choose a category and item, then take or upload photo(s).'){
 scanFinalCount=0;scanFinalName='';scanFinalCategory='';scanFinalClass='';scanImageCount=0;$('detectedCount').textContent='—';$('scanManualCount').value=0;$('confirmScan').disabled=true;$('scanStatus').textContent=message;$('scanPreviews').innerHTML='';$('scanCameraPhoto').value='';$('scanUploadPhotos').value='';
}
$('scanCategory').onchange=()=>{const opts=scanMap[$('scanCategory').value]||{};fillSelect($('scanItem'),Object.keys(opts),'Choose supported item');$('scanItem').disabled=!Object.keys(opts).length;resetEnhancedScan('Choose a specific supported item to scan.');};
$('scanItem').onchange=()=>resetEnhancedScan('Ready to scan '+$('scanItem').value+'. You may take a photo or upload multiple photos.');
$('scanManualCount').oninput=()=>{const n=Number($('scanManualCount').value);if(Number.isInteger(n)&&n>=0&&n<=9999){$('detectedCount').textContent=String(n);$('confirmScan').disabled=!(scanFinalName&&n>0);}else $('confirmScan').disabled=true;};
async function scanSelectedFiles(fileList){
 if(!adminOnly())return;const files=Array.from(fileList||[]).filter(f=>f.type.startsWith('image/'));if(!files.length)return;if(files.length>20){alert('Please scan up to 20 photos at a time.');return;}
 const categoryName=$('scanCategory').value,itemName=$('scanItem').value,targetClass=(scanMap[categoryName]||{})[itemName];if(!targetClass){alert('Choose a supported category and item first.');return;}
 $('confirmScan').disabled=true;$('scanStatus').textContent=`Preparing the recognition model and scanning ${files.length} photo(s)… First use requires an internet connection.`;$('scanPreviews').innerHTML='';scanFinalCount=0;scanFinalName=itemName;scanFinalCategory=categoryName;scanFinalClass=targetClass;scanImageCount=files.length;
 try{
  if(!window.cocoSsd||!window.tf)throw Error('Scanner libraries are unavailable. Connect to the internet and reload the app.');if(!model){await tf.ready();model=await cocoSsd.load({base:'lite_mobilenet_v2'});}
  for(let i=0;i<files.length;i++){
   const file=files[i],url=URL.createObjectURL(file),img=new Image();img.src=url;
   try{await img.decode();const preds=await model.detect(img);const hits=preds.filter(p=>p.class===targetClass&&p.score>=0.40);scanFinalCount+=hits.length;
    const box=document.createElement('div');box.className='scanThumb';const canvas=document.createElement('canvas');const scale=Math.min(1,760/img.naturalWidth);canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);ctx.lineWidth=Math.max(2,canvas.width/250);ctx.strokeStyle='#00a65a';ctx.fillStyle='#00a65a';ctx.font=`bold ${Math.max(12,canvas.width/45)}px Arial`;hits.forEach(hit=>{const [x,y,w,h]=hit.bbox.map(v=>v*scale);ctx.strokeRect(x,y,w,h);ctx.fillText(`${Math.round(hit.score*100)}%`,x,Math.max(14,y-3));});const caption=document.createElement('div');caption.className='meta';caption.textContent=`${file.name}: ${hits.length} possible ${itemName}(s)`;box.append(canvas,caption);$('scanPreviews').append(box);
   }finally{URL.revokeObjectURL(url);}
  }
  $('scanManualCount').value=scanFinalCount;$('detectedCount').textContent=String(scanFinalCount);$('scanStatus').textContent=`Scanned ${files.length} photo(s). Model found ${scanFinalCount} possible ${itemName}(s). Inspect each preview and correct the quantity before Admin confirmation. Recognition is based on the general class “${targetClass}”, not exact school-item identity.`;$('confirmScan').disabled=scanFinalCount<1;
 }catch(err){$('scanStatus').textContent=err.message||'Scanning failed. Try clearer photos.';$('detectedCount').textContent='—';$('confirmScan').disabled=true;}
}
$('scanCameraPhoto').onchange=e=>scanSelectedFiles(e.target.files);
$('scanUploadPhotos').onchange=e=>scanSelectedFiles(e.target.files);
$('confirmScan').onclick=()=>{
 if(!adminOnly()||!scanFinalName)return;const count=Number($('scanManualCount').value);if(!Number.isInteger(count)||count<1||count>9999){alert('Enter a corrected quantity of at least 1.');return;}
 const name=scanFinalName,categoryName=scanFinalCategory,location=$('scanLocation').value;const existing=items.find(x=>x.name.toLowerCase()===name.toLowerCase()&&String(x.location).toLowerCase()===String(location).toLowerCase());
 if(existing&&!confirm(`Possible duplicate warning: ${name} already exists at ${location} (Item ID: ${existing.id}, current quantity: ${existing.qty}). Add ${count} to this record?\n\nChoose Cancel to avoid a duplicate quantity change.`))return;
 if(!confirm(`Admin confirmation required. Save ${count} ${name}(s) at ${location}? This count may be an estimate; verify the photos first.`))return;
 if(existing){existing.qty=(Number(existing.qty)||0)+count;existing.available=(Number(existing.available)||0)+count;existing.updated=new Date().toISOString();log(`Scanner admin-confirmed ${count} additional ${name}(s) at ${location}; total ${existing.qty}`);}
 else{const id='SCAN-'+Date.now().toString().slice(-7);items.push({id,name,macro:categoryName,micro:categoryName,category:categoryName,specific:name,qty:count,available:count,borrowed:0,repair:0,missing:0,condition:'Working',location,responsible:'Property Custodian',remarks:`Added from ${scanImageCount} photo(s); estimate manually reviewed and Admin-confirmed.`,updated:new Date().toISOString()});log(`Scanner admin-confirmed new record ${id}: ${count} ${name}(s) at ${location}`);}
 write();$('scanStatus').textContent=`Saved ${count} ${name}(s) after Admin confirmation. Check the Inventory page for the updated record.`;$('detectedCount').textContent='Saved';$('confirmScan').disabled=true;scanFinalName='';
};
// Reports preserve structured type, priority, item, and timestamp fields; old report entries remain readable.
$('reportForm').onsubmit=e=>{e.preventDefault();if(!adminOnly())return;const itemId=$('reportItem').value;reports.unshift({id:'RPT-'+Date.now(),item:itemId,type:$('reportType').value,severity:$('reportSeverity').value,text:$('reportText').value.trim(),date:new Date().toLocaleString(),timestamp:new Date().toISOString()});log(`Created ${$('reportSeverity').value} ${$('reportType').value} report${itemId?' for '+(items.find(x=>x.id===itemId)?.name||itemId):''}`);$('reportText').value='';write();};
const renderReportsEnhanced=function(){
 const host=$('reportsList');if(!host)return;host.innerHTML=reports.length?reports.map(r=>{const item=items.find(x=>x.id===r.item)?.name||r.item||'General report';return `<article class="report"><div class="itemTop"><b>${safe(r.type||'Inventory Report')} · ${safe(item)}</b><span class="tag">${safe(r.severity||'Normal')}</span></div><div class="meta">${safe(r.date||'')} ${r.id?'· '+safe(r.id):''}</div>${safe(r.text||'')}</article>`;}).join(''):'<div class="empty">No reports yet.</div>';
};
renderReports=renderReportsEnhanced;
$('exportReportsBtn')?.addEventListener('click',()=>{if(!adminOnly())return;const rows=[['Report ID','Date','Type','Priority','Item','Details'],...reports.map(r=>[r.id||'',r.date||'',r.type||'General',r.severity||'Normal',items.find(x=>x.id===r.item)?.name||r.item||'General',r.text||''])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Reports.csv',csv,'text/csv');});
$('exportBorrowingsBtn')?.addEventListener('click',()=>{if(!adminOnly())return;const rows=[['Record ID','Item ID','Item','Borrower','Issued','Returned','Outstanding','Borrow Date','Due Date','Status','Purpose'],...borrowRecords.map(r=>[r.id,r.itemId,r.item,r.borrower,r.issuedQty,r.returnedQty||0,r.outstandingQty,r.borrowDate,r.dueDate,r.status,r.purpose])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Borrowing-Records.csv',csv,'text/csv');});
$('exportRepairsBtn')?.addEventListener('click',()=>{if(!adminOnly())return;const rows=[['Repair ID','Item ID','Item','Quantity','Issue','Technician','Cost','Status','Opened','Completed','Notes','Completion Notes'],...repairRecords.map(r=>[r.id,r.itemId,r.item,r.qty,r.issue,r.technician,r.cost,r.status,r.openedAt,r.completedAt,r.notes,r.completionNotes])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Repair-Records.csv',csv,'text/csv');});
$('exportHistoryBtn')?.addEventListener('click',()=>{if(!adminOnly())return;const rows=[['Date','Mode','Transaction'],...logs.map(l=>[l.date||'',l.mode||'',l.message||l])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Transaction-History.csv',csv,'text/csv');});
$('historySearch')?.addEventListener('input',renderHistoryEnhanced);
renderHistory=renderHistoryEnhanced;
// Settings include working theme, palette, sizing, sound and basic English/Filipino labels.
const baseApplySettings=applySettings;
applySettings=function(){
 baseApplySettings();if(appSettings.display==='system'){document.body.classList.toggle('dark',!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches));}else{document.body.classList.toggle('dark',appSettings.display==='dark');}document.documentElement.lang=appSettings.language==='fil'?'fil':'en';
 const fil=appSettings.language==='fil';
 const labels=fil?{Dashboard:'Dashboard',Inventory:'Imbentaryo','Borrow & Request Items':'Pahiram at Kahilingan','Individual Borrowing Records':'Mga Tala ng Paghiram','Repair Management':'Pamamahala ng Pagkukumpuni','App Settings':'Mga Setting','Reports & Analytics':'Mga Ulat at Pagsusuri','Transaction History & Backup':'Kasaysayan at Backup','Save Settings':'I-save ang Settings','Submit Report':'Isumite ang Ulat','Confirm and Add to Inventory':'Kumpirmahin at Idagdag sa Imbentaryo','Borrowing Records':'Mga Tala ng Paghiram','Repairs':'Pagkukumpuni','History':'Kasaysayan','Requests':'Mga Kahilingan','Home':'Home','Settings':'Mga Setting','Export Reports CSV':'I-export ang Ulat CSV','Export Loan CSV':'I-export ang Paghiram CSV','Export Repair CSV':'I-export ang Repair CSV','Export History CSV':'I-export ang Kasaysayan CSV','Download Backup':'I-download ang Backup','Restore Backup':'Ibalik ang Backup'}:{};
 document.querySelectorAll('h1,button').forEach(el=>{if(!el.dataset.originalLabel)el.dataset.originalLabel=el.textContent;const original=el.dataset.originalLabel.trim();if(labels[original])el.textContent=labels[original];else if(!fil&&el.dataset.originalLabel)el.textContent=el.dataset.originalLabel;});
 const labelMap=fil?{'Text Size':'Laki ng Teksto','App Color':'Kulay ng App','Language':'Wika','Display Mode':'Display Mode','Sounds':'Tunog','Sound Volume':'Lakas ng Tunog','Your Name':'Pangalan','Item Requested':'Kagamitang Hinihiling','Quantity':'Dami','Purpose':'Layunin','Equipment Category':'Kategorya ng Kagamitan','Specific Item':'Partikular na Kagamitan','Condition':'Kondisyon','Location':'Lokasyon','Person Responsible':'Taong Responsable','Remarks':'Mga Tala','Report Type':'Uri ng Ulat','Priority':'Prayoridad','Issue / Report':'Isyu / Ulat'}:{};
 document.querySelectorAll('label').forEach(el=>{const node=Array.from(el.childNodes).find(n=>n.nodeType===3&&n.textContent.trim());if(node){if(!el.dataset.labelOriginal)el.dataset.labelOriginal=node.textContent.trim();const original=el.dataset.labelOriginal;if(fil&&labelMap[original])node.textContent=labelMap[original];else if(!fil)node.textContent=original;}});
};
applySettings();
// Exports include the new records; restore remains backward compatible with v8 backups.
const originalBackupClick=$('backupBtn').onclick;
$('backupBtn').onclick=()=>{if(!adminOnly())return;download('SchoolTrack-EAPIHS-Backup-v9.json',JSON.stringify({items,reports,logs,requests,borrowings:borrowRecords,repairs:repairRecords,settings:appSettings,version:9,exportedAt:new Date().toISOString()},null,2),'application/json');};
const originalRestoreChange=$('restoreFile').onchange;
$('restoreFile').onchange=e=>{if(!adminOnly()){e.target.value='';return;}const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(!Array.isArray(d.items)||!Array.isArray(d.logs)||!Array.isArray(d.reports))throw Error('Invalid backup');if(!confirm('Replace current inventory, reports, requests, history, loans and repairs with this backup?'))return;items=d.items;logs=d.logs;reports=d.reports;requests=Array.isArray(d.requests)?d.requests:[];borrowRecords=Array.isArray(d.borrowings)?d.borrowings:[];repairRecords=Array.isArray(d.repairs)?d.repairs:[];if(d.settings&&typeof d.settings==='object'){appSettings={...defaultSettings,...d.settings};localStorage.setItem(KEYS.settings,JSON.stringify(appSettings));}write();applySettings();alert('Backup restored.');}catch(err){alert('This backup file is invalid. No data was changed.');}finally{e.target.value='';}};reader.readAsText(f);};
// Existing records generated in v8 do not have individual loan entries; future checkouts are fully tracked.
renderEnhanced();
