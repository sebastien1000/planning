const $ = (id) => document.getElementById(id);
const todayISO = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, days) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + days); return d.toISOString().slice(0,10); };
const minutes = (time) => { const [h,m] = time.split(':').map(Number); return h*60+m; };
const timeFromMinutes = (total) => `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
const uid = () => Math.random().toString(36).slice(2,9);

const defaultData = {
  currentUser: null,
  currentDate: todayISO(),
  currentRoom: 'Salle Ongles',
  users: {
    admin: { name: 'Admin', role: 'admin' },
    julie: { name: 'Julie', role: 'collaboratrice' },
    marion: { name: 'Marion', role: 'collaboratrice' }
  },
  rooms: ['Salle Ongles', 'Salle Ongles 2', 'Salle Noire', 'Baby Spa', 'Extérieur'],
  services: [
    { id:'s1', name:'Pose gel', duration:90, room:'Salle Ongles' },
    { id:'s2', name:'Remplissage gel', duration:90, room:'Salle Ongles' },
    { id:'s3', name:'Manucure', duration:60, room:'Salle Ongles' },
    { id:'s4', name:'Cils volume', duration:90, room:'Salle Noire' },
    { id:'s5', name:'Épilation', duration:60, room:'Salle Noire' },
    { id:'s6', name:'Baby spa', duration:60, room:'Baby Spa' },
    { id:'s7', name:'Tatouage', duration:120, room:'Salle Noire' },
    { id:'s8', name:'Prestation extérieure', duration:120, room:'Extérieur' }
  ],
  clients: [
    { id:'c1', name:'Camille L.', phone:'06 12 34 56 78', email:'camille@email.com', frequency:21, defaultService:'s2', defaultOwner:'julie', notes:'Aime les tons nude. Ongles fragiles.' },
    { id:'c2', name:'Sophie M.', phone:'06 22 33 44 55', email:'', frequency:15, defaultService:'s2', defaultOwner:'julie', notes:'Préfère les RDV le matin.' },
    { id:'c3', name:'Laura B.', phone:'06 98 76 54 32', email:'laura@email.com', frequency:21, defaultService:'s1', defaultOwner:'marion', notes:'Nail art simple, pas trop long.' }
  ],
  bookings: []
};

let db = load();
migrateData();
seedBookings();
renderAll();

function load(){
  const saved = localStorage.getItem('salonMvpData');
  if(saved) return JSON.parse(saved);
  return structuredClone(defaultData);
}
function save(){ localStorage.setItem('salonMvpData', JSON.stringify(db)); }
function migrateData(){
  // Ajoute les nouvelles salles même si l'utilisateur a déjà des données en localStorage.
  defaultData.rooms.forEach(room => { if(!db.rooms.includes(room)) db.rooms.push(room); });
  db.services.forEach(s => {
    if(s.room === 'Salle Ongle') s.room = 'Salle Ongles';
    if(s.name && s.name.toLowerCase().includes('baby spa')) s.room = 'Baby Spa';
    if(s.room === 'Bay Spa') s.room = 'Baby Spa';
  });
  save();
}
function resolveRoom(serviceId, owner){
  const s = service(serviceId);
  // Les prestations d'ongles utilisent automatiquement le bureau de la collaboratrice.
  if(s.room === 'Salle Ongles') return owner === 'marion' ? 'Salle Ongles 2' : 'Salle Ongles';
  return s.room;
}
function seedBookings(){
  if(db.bookings.length) return;
  const d = db.currentDate;
  db.bookings = [
    { id:uid(), clientId:'c1', owner:'julie', serviceId:'s1', date:d, start:'09:00', duration:90, room:'Salle Ongles', notes:'Pose naturelle', status:'confirmed' },
    { id:uid(), clientId:'c2', owner:'julie', serviceId:'s2', date:d, start:'11:00', duration:90, room:'Salle Ongles', notes:'Retouche', status:'confirmed' },
    { id:uid(), clientId:'c3', owner:'marion', serviceId:'s4', date:d, start:'09:30', duration:90, room:'Salle Noire', notes:'Volume léger', status:'confirmed' },
    { id:uid(), clientId:'c3', owner:'marion', serviceId:'s1', date:d, start:'16:00', duration:90, room:'Salle Ongles 2', notes:'Pose gel Marion', status:'confirmed' },
    { id:uid(), clientId:'c2', owner:'julie', serviceId:'s6', date:d, start:'15:00', duration:60, room:'Baby Spa', notes:'Séance baby spa', status:'confirmed' },
    { id:uid(), clientId:'block', owner:'admin', serviceId:'block', date:d, start:'14:00', duration:120, room:'Salle Noire', notes:'Formation équipe', status:'blocked' }
  ];
  save();
}
function service(id){ return db.services.find(s=>s.id===id) || {name:'Blocage', duration:60, room:'Salle Ongles'}; }
function client(id){ return db.clients.find(c=>c.id===id) || {name:'Salle bloquée', frequency:0}; }
function canSeeDetails(b){ return db.currentUser === 'admin' || b.owner === db.currentUser || b.status === 'blocked'; }

$('loginBtn').onclick = () => {
  if($('loginPassword').value !== 'demo') return alert('Mot de passe démo : demo');
  db.currentUser = $('loginUser').value;
  if($('rememberMe').checked) localStorage.setItem('salonMvpLastUser', db.currentUser);
  save(); renderAll(); showScreen('appScreen');
};
$('forgotBtn').onclick = () => alert('MVP : demander à l’admin de générer un lien de réinitialisation.');
$('logoutBtn').onclick = () => { db.currentUser = null; save(); showScreen('loginScreen'); };
$('resetDemoBtn').onclick = () => { localStorage.removeItem('salonMvpData'); db = structuredClone(defaultData); seedBookings(); renderAll(); };

function showScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }
function showView(id){ document.querySelectorAll('.view').forEach(v=>v.classList.remove('active')); $(id).classList.add('active'); document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active', b.dataset.view===id)); $('addBookingBtn').style.display = id==='planningView' ? 'block' : 'none'; }

document.querySelectorAll('.bottom-nav button').forEach(btn=>btn.onclick=()=>showView(btn.dataset.view));
$('prevDay').onclick = () => { db.currentDate = addDays(db.currentDate, -1); save(); renderPlanning(); };
$('nextDay').onclick = () => { db.currentDate = addDays(db.currentDate, 1); save(); renderPlanning(); };
$('addBookingBtn').onclick = () => openBooking();
$('photoBtn').onclick = () => $('photoInput').click();
$('photoInput').onchange = (e) => {
  const file = e.target.files[0]; if(!file) return;
  const url = URL.createObjectURL(file);
  $('photoPreview').innerHTML = `<img class="photo-thumb" src="${url}" alt="Photo planning papier">`;
};
$('blockRoomBtn').onclick = () => openBlockRoom();

function renderAll(){
  const last = localStorage.getItem('salonMvpLastUser'); if(last) $('loginUser').value = last;
  if(db.currentUser) showScreen('appScreen');
  const u = db.users[db.currentUser] || db.users.admin;
  $('userRole').textContent = db.currentUser ? `${u.name} • ${u.role}` : 'Planning partagé';
  renderPlanning(); renderClients(); renderServices(); fillSelects();
}
function renderPlanning(){
  const date = new Date(db.currentDate + 'T12:00');
  $('currentDateLabel').textContent = date.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  $('roomTabs').innerHTML = db.rooms.map(r=>`<button class="${r===db.currentRoom?'active':''}" data-room="${r}">${iconRoom(r)} ${r}</button>`).join('');
  document.querySelectorAll('#roomTabs button').forEach(b=>b.onclick=()=>{db.currentRoom=b.dataset.room; save(); renderPlanning();});
  const startHour = 9, endHour = 19;
  let html = '';
  for(let h=startHour; h<=endHour; h++) html += `<div class="hour">${String(h).padStart(2,'0')}:00</div><div class="slot"></div>`;
  $('timeline').innerHTML = html;
  const dayBookings = db.bookings.filter(b=>b.date===db.currentDate && b.room===db.currentRoom);
  dayBookings.forEach(b => {
    const top = (minutes(b.start) - startHour*60) * 72/60;
    const height = Math.max(50, b.duration * 72/60 - 6);
    const privateView = !canSeeDetails(b);
    const cls = b.status === 'blocked' ? 'block' : b.status === 'future' ? 'future' : privateView ? 'private' : (b.owner!==db.currentUser ? 'other' : '');
    const title = renderEventTitle(b, privateView);
    const el = document.createElement('div');
    el.className = `event ${cls}`;
    el.style.top = `${top}px`; el.style.height = `${height}px`;
    el.innerHTML = `${title}<span>${b.start} – ${timeFromMinutes(minutes(b.start)+b.duration)}</span>${actionsHtml(b)}`;
    $('timeline').appendChild(el);
    el.querySelectorAll('button').forEach(btn=>btn.onclick=(ev)=>{ev.stopPropagation(); handleEventAction(btn.dataset.action, b.id);});
  });
}
function renderEventTitle(b, privateView){
  if(b.status === 'blocked') return `<b>🔒 Salle bloquée</b><span>${b.notes || 'Indisponible'}</span>`;
  if(privateView) return `<b>Réservé – ${db.users[b.owner].name}</b><span>${b.room} • ${b.duration} min</span>`;
  return `<b>${client(b.clientId).name}</b><span>${service(b.serviceId).name} • ${db.users[b.owner].name}</span>`;
}
function actionsHtml(b){
  if(db.currentUser !== 'admin' && b.owner !== db.currentUser) return '';
  if(b.status === 'future') return `<div class="actions"><button data-action="edit">Modifier</button><button data-action="delete">Annuler</button></div>`;
  if(b.status === 'blocked') return `<div class="actions"><button data-action="edit">Modifier</button><button data-action="delete">Annuler</button></div>`;
  return `<div class="actions"><button data-action="end">Fin prestation</button><button data-action="edit">Modifier</button><button data-action="delete">Annuler</button></div>`;
}
function handleEventAction(action, id){
  const b = db.bookings.find(x=>x.id===id);
  if(action==='delete'){ if(confirm('Annuler cette réservation ?')){ db.bookings = db.bookings.filter(x=>x.id!==id); save(); renderPlanning(); }}
  if(action==='edit') openBooking(b);
  if(action==='end') openNextProposal(b);
}
function iconRoom(r){ return r==='Salle Ongles'?'💅':r==='Salle Ongles 2'?'💅²':r==='Salle Noire'?'👁':r==='Baby Spa'?'🛁':'☀️'; }

function renderClients(){
  $('clientList').innerHTML = db.clients.map(c=>{
    const s = service(c.defaultService);
    const upcoming = db.bookings.filter(b=>b.clientId===c.id && b.status==='future').length;
    return `<div class="list-item" onclick="editClient('${c.id}')">
      <div class="row"><b>${c.name}</b><span class="badge">${c.frequency ? 'Tous les '+c.frequency+' jours':'Sans habitude'}</span></div>
      <p class="tiny">${c.phone || ''} ${c.email ? '• '+c.email : ''}</p>
      <p>${s.name} • ${db.users[c.defaultOwner]?.name || 'Julie'} • ${s.room}</p>
      <p class="tiny">${upcoming} prochain RDV à valider/prévu</p>
    </div>`;
  }).join('');
}
window.editClient = (id) => openClient(db.clients.find(c=>c.id===id));
$('newClientBtn').onclick=()=>openClient();

function renderServices(){
  $('serviceList').innerHTML = db.services.map(s=>`<div class="list-item" onclick="editService('${s.id}')"><div class="row"><b>${s.name}</b><span class="badge">${s.room}</span></div><p>${s.duration} min</p></div>`).join('');
}
window.editService = (id) => openService(db.services.find(s=>s.id===id));
$('newServiceBtn').onclick=()=>openService();

function fillSelects(){
  $('bookingClient').innerHTML = db.clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('bookingService').innerHTML = db.services.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  $('clientDefaultService').innerHTML = db.services.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
}
function refreshBookingRoom(){
  const s = service($('bookingService').value);
  const owner = $('bookingOwner').value;
  $('bookingDuration').value = s.duration;
  $('bookingRoom').value = resolveRoom(s.id, owner);
}
$('bookingService').onchange = refreshBookingRoom;
$('bookingOwner').onchange = refreshBookingRoom;

function openBooking(b){
  fillSelects(); $('bookingError').textContent='';
  $('bookingTitle').textContent = b ? 'Modifier réservation' : 'Nouvelle réservation';
  $('bookingId').value = b?.id || '';
  $('bookingClient').value = b?.clientId || db.clients[0].id;
  $('bookingOwner').value = b?.owner || (db.currentUser==='admin'?'julie':db.currentUser);
  $('bookingService').value = b?.serviceId || db.services[0].id;
  $('bookingDate').value = b?.date || db.currentDate;
  $('bookingTime').value = b?.start || '10:00';
  $('bookingDuration').value = b?.duration || service($('bookingService').value).duration;
  $('bookingRoom').value = b?.room || resolveRoom($('bookingService').value, $('bookingOwner').value);
  $('bookingNotes').value = b?.notes || '';
  $('bookingDialog').showModal();
}
$('bookingForm').onsubmit = (e) => {
  e.preventDefault();
  const id = $('bookingId').value || uid();
  const s = service($('bookingService').value);
  const booking = { id, clientId:$('bookingClient').value, owner:$('bookingOwner').value, serviceId:s.id, date:$('bookingDate').value, start:$('bookingTime').value, duration:Number($('bookingDuration').value), room:resolveRoom(s.id, $('bookingOwner').value), notes:$('bookingNotes').value, status:'confirmed' };
  const conflict = findConflict(booking, id);
  if(conflict){ $('bookingError').textContent = `Impossible : ${booking.room} est déjà prise de ${conflict.start} à ${timeFromMinutes(minutes(conflict.start)+conflict.duration)}.`; return; }
  const index = db.bookings.findIndex(b=>b.id===id);
  if(index>=0) db.bookings[index]=booking; else db.bookings.push(booking);
  save(); $('bookingDialog').close(); renderAll();
};
function openBlockRoom(){
  const blockService = { id:'block', name:'Blocage salle', duration:120, room:db.currentRoom==='Extérieur'?'Salle Ongles':db.currentRoom };
  $('bookingTitle').textContent = 'Bloquer une salle';
  fillSelects();
  $('bookingId').value = uid(); $('bookingClient').innerHTML = '<option value="block">Salle bloquée</option>';
  $('bookingOwner').value = 'admin'; $('bookingService').innerHTML = '<option value="block">Indisponible</option>';
  $('bookingDate').value = db.currentDate; $('bookingTime').value = '14:00'; $('bookingDuration').value = blockService.duration; $('bookingRoom').value = blockService.room; $('bookingNotes').value='Formation équipe'; $('bookingError').textContent='';
  $('bookingDialog').showModal();
};

function findConflict(newB, ignoreId){
  if(newB.room === 'Extérieur') return null;
  const a1 = minutes(newB.start), a2 = a1 + newB.duration;
  return db.bookings.find(b => b.id!==ignoreId && b.date===newB.date && b.room===newB.room && overlaps(a1,a2,minutes(b.start),minutes(b.start)+b.duration));
}
function overlaps(a1,a2,b1,b2){ return a1 < b2 && b1 < a2; }

function openClient(c){
  fillSelects(); $('clientId').value=c?.id||''; $('clientName').value=c?.name||''; $('clientPhone').value=c?.phone||''; $('clientEmail').value=c?.email||''; $('clientFrequency').value=String(c?.frequency ?? 21); $('clientDefaultService').value=c?.defaultService||db.services[0].id; $('clientDefaultOwner').value=c?.defaultOwner||'julie'; $('clientNotes').value=c?.notes||''; $('clientDialog').showModal();
}
$('clientForm').onsubmit=(e)=>{e.preventDefault(); const id=$('clientId').value||uid(); const c={id,name:$('clientName').value,phone:$('clientPhone').value,email:$('clientEmail').value,frequency:Number($('clientFrequency').value),defaultService:$('clientDefaultService').value,defaultOwner:$('clientDefaultOwner').value,notes:$('clientNotes').value}; const i=db.clients.findIndex(x=>x.id===id); if(i>=0) db.clients[i]=c; else db.clients.push(c); save(); $('clientDialog').close(); renderAll();};
function openService(s){ $('serviceId').value=s?.id||''; $('serviceName').value=s?.name||''; $('serviceDuration').value=s?.duration||60; $('serviceRoom').value=s?.room||'Salle Ongles'; $('serviceDialog').showModal(); }
$('serviceForm').onsubmit=(e)=>{e.preventDefault(); const id=$('serviceId').value||uid(); const s={id,name:$('serviceName').value,duration:Number($('serviceDuration').value),room:$('serviceRoom').value}; const i=db.services.findIndex(x=>x.id===id); if(i>=0) db.services[i]=s; else db.services.push(s); save(); $('serviceDialog').close(); renderAll();};

function openNextProposal(b){
  const c = client(b.clientId); const s = service(b.serviceId);
  const freq = c.frequency || 21;
  const proposed = addDays(b.date, freq);
  $('nextSummary').innerHTML = `<b>${c.name}</b><p>${s.name} terminé • habitude : tous les ${freq} jours</p><p>Salle proposée : ${resolveRoom(s.id, b.owner)} • ${db.users[b.owner].name}</p>`;
  $('nextDate').value = proposed; $('nextTime').value = b.start; $('nextDuration').value = b.duration; $('nextError').textContent='';
  $('nextDialog').dataset.source = b.id;
  $('nextDialog').showModal();
}
$('nextForm').onsubmit=(e)=>{
  e.preventDefault();
  const source = db.bookings.find(b=>b.id===$('nextDialog').dataset.source); if(!source) return;
  const next = {...source, id:uid(), date:$('nextDate').value, start:$('nextTime').value, duration:Number($('nextDuration').value), room:resolveRoom(source.serviceId, source.owner), status:'future', notes:'Prochain RDV proposé après fin de prestation'};
  const conflict = findConflict(next, '');
  if(conflict){ $('nextError').textContent = `Conflit : ${next.room} déjà prise à cette heure. Modifie la proposition.`; return; }
  db.bookings.push(next); save(); $('nextDialog').close(); db.currentDate = next.date; db.currentRoom = next.room; renderAll();
};
$('skipNextBtn').onclick=()=> $('nextDialog').close();
$('modifyNextBtn').onclick=()=> $('nextDialog').close();

function proposeInlineIfNeeded(){ /* prévu pour extension future */ }
