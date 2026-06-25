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
  mode: 'day',
  users: {
    admin: { name: 'Admin', role: 'admin', password:'demo' },
    julie: { name: 'Julie', role: 'collaboratrice', password:'demo' },
    marion: { name: 'Marion', role: 'collaboratrice', password:'demo' }
  },
  rooms: ['Salle Ongles', 'Salle Ongles 2', 'Salle Noire', 'Baby Spa', 'Extérieur'],
  services: [
    { id:'s1', name:'Pose gel', duration:90, price:35, room:'Salle Ongles' },
    { id:'s2', name:'Remplissage gel', duration:90, price:32, room:'Salle Ongles' },
    { id:'s3', name:'Manucure', duration:60, price:25, room:'Salle Ongles' },
    { id:'s4', name:'Cils volume', duration:90, price:50, room:'Salle Noire' },
    { id:'s5', name:'Épilation', duration:60, price:25, room:'Salle Noire' },
    { id:'s6', name:'Baby spa', duration:60, price:45, room:'Baby Spa' },
    { id:'s7', name:'Tatouage', duration:120, price:80, room:'Salle Noire' },
    { id:'s8', name:'Prestation extérieure', duration:120, price:60, room:'Extérieur' }
  ],
  clients: [
    { id:'c1', name:'Camille L.', phone:'06 12 34 56 78', email:'camille@email.com', frequency:21, defaultService:'s2', defaultOwner:'julie', notes:'Aime les tons nude. Ongles fragiles.' },
    { id:'c2', name:'Sophie M.', phone:'06 22 33 44 55', email:'', frequency:15, defaultService:'s2', defaultOwner:'julie', notes:'Préfère les RDV le matin.' },
    { id:'c3', name:'Laura B.', phone:'06 98 76 54 32', email:'laura@email.com', frequency:21, defaultService:'s1', defaultOwner:'marion', notes:'Nail art simple, pas trop long.' },
    { id:'c4', name:'Emma R.', phone:'06 10 20 30 40', email:'', frequency:28, defaultService:'s6', defaultOwner:'marion', notes:'Baby spa, créneau calme.' }
  ],
  bookings: [],
  resetLinks: []
};

let db = load();
migrateData();
seedBookings();
renderAll();

function load(){
  const saved = localStorage.getItem('salonMvpDataFull');
  if(saved) return JSON.parse(saved);
  return structuredClone(defaultData);
}
function save(){ localStorage.setItem('salonMvpDataFull', JSON.stringify(db)); }
function migrateData(){
  db.rooms ||= []; db.services ||= []; db.clients ||= []; db.bookings ||= []; db.resetLinks ||= [];
  defaultData.rooms.forEach(room => { if(!db.rooms.includes(room)) db.rooms.push(room); });
  Object.entries(defaultData.users).forEach(([key,u])=>{ if(!db.users[key]) db.users[key]=u; if(!db.users[key].password) db.users[key].password='demo'; });
  db.services.forEach(s => {
    if(s.room === 'Salle Ongle') s.room = 'Salle Ongles';
    if(s.room === 'Bay Spa') s.room = 'Baby Spa';
    if(s.name && s.name.toLowerCase().includes('baby spa')) s.room = 'Baby Spa';
    if(s.price == null) s.price = 0;
  });
  if(!db.mode) db.mode='day';
  save();
}
function seedBookings(){
  if(db.bookings.length) return;
  const d = db.currentDate;
  db.bookings = [
    { id:uid(), clientId:'c1', owner:'julie', serviceId:'s1', date:d, start:'09:00', duration:90, room:'Salle Ongles', price:35, notes:'Pose naturelle', status:'confirmed' },
    { id:uid(), clientId:'c2', owner:'julie', serviceId:'s2', date:d, start:'11:00', duration:90, room:'Salle Ongles', price:32, notes:'Retouche', status:'confirmed' },
    { id:uid(), clientId:'c3', owner:'marion', serviceId:'s4', date:d, start:'09:30', duration:90, room:'Salle Noire', price:50, notes:'Volume léger', status:'confirmed' },
    { id:uid(), clientId:'c3', owner:'marion', serviceId:'s1', date:d, start:'16:00', duration:90, room:'Salle Ongles 2', price:35, notes:'Pose gel Marion', status:'confirmed' },
    { id:uid(), clientId:'c4', owner:'marion', serviceId:'s6', date:d, start:'15:00', duration:60, room:'Baby Spa', price:45, notes:'Séance baby spa', status:'confirmed' },
    { id:uid(), clientId:'block', owner:'admin', serviceId:'block', date:d, start:'14:00', duration:120, room:'Salle Noire', price:0, notes:'Formation équipe', status:'blocked' }
  ];
  save();
}
function service(id){ return db.services.find(s=>s.id===id) || {id:'block',name:'Blocage', duration:60, price:0, room:'Salle Ongles'}; }
function client(id){ return db.clients.find(c=>c.id===id) || {name:'Salle bloquée', frequency:0}; }
function currentUser(){ return db.users[db.currentUser]; }
function isAdmin(){ return currentUser()?.role === 'admin'; }
function collabs(){ return Object.entries(db.users).filter(([k,u])=>u.role==='collaboratrice' || k==='admin'); }
function canSeeDetails(b){ return isAdmin() || b.owner === db.currentUser || b.status === 'blocked'; }
function resolveRoom(serviceId, owner){
  const s = service(serviceId);
  if(s.room === 'Salle Ongles') return owner === 'marion' ? 'Salle Ongles 2' : 'Salle Ongles';
  if(s.name?.toLowerCase().includes('baby spa')) return 'Baby Spa';
  return s.room;
}

function renderLoginUsers(){
  // Admin n'est pas affiché dans la démo : seules les collaboratrices sont proposées.
  // L'accès admin reste possible en saisissant manuellement l'identifiant "admin".
  $('loginUserList').innerHTML = Object.entries(db.users)
    .filter(([key,u]) => u.role === 'collaboratrice')
    .map(([key,u])=>`<option value="${key}">${u.name}</option>`)
    .join('');
  const last = localStorage.getItem('salonMvpLastUser');
  $('loginUser').value = last && db.users[last] && db.users[last].role === 'collaboratrice' ? last : '';
}
$('loginBtn').onclick = () => {
  const login = $('loginUser').value.toLowerCase().trim();
  if(!db.users[login]) return alert('Utilisateur inconnu. Démo : Julie ou Marion. Accès admin caché.');
  if($('loginPassword').value !== db.users[login].password) return alert('Mot de passe incorrect. Démo de base : demo');
  db.currentUser = login;
  if($('rememberMe').checked) localStorage.setItem('salonMvpLastUser', db.currentUser);
  save(); renderAll(); showScreen('appScreen');
};
$('forgotBtn').onclick = () => alert('MVP : l’admin peut changer le mot de passe ou générer un lien dans l’onglet Comptes.');
$('logoutBtn').onclick = () => { db.currentUser = null; save(); showScreen('loginScreen'); };
$('resetDemoBtn').onclick = () => { localStorage.removeItem('salonMvpDataFull'); db = structuredClone(defaultData); seedBookings(); renderAll(); alert('Données démo réinitialisées.'); };

function showScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }
function showView(id){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active')); $(id).classList.add('active');
  document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active', b.dataset.view===id));
  $('addBookingBtn').style.display = id==='planningView' ? 'block' : 'none';
  $('photoQuickBtn').style.display = id==='planningView' ? 'block' : 'none';
}

document.querySelectorAll('.bottom-nav button').forEach(btn=>btn.onclick=()=>showView(btn.dataset.view));
$('homeBtn').onclick = () => { db.mode = db.mode || 'day'; save(); showView('planningView'); renderPlanning(); };
document.querySelectorAll('#modeTabs button').forEach(btn=>btn.onclick=()=>{ db.mode=btn.dataset.mode; save(); renderPlanning(); });
$('prevDay').onclick = () => { db.currentDate = addDays(db.currentDate, db.mode==='month' ? -30 : db.mode==='week' ? -7 : -1); save(); renderPlanning(); };
$('nextDay').onclick = () => { db.currentDate = addDays(db.currentDate, db.mode==='month' ? 30 : db.mode==='week' ? 7 : 1); save(); renderPlanning(); };
$('addBookingBtn').onclick = () => openBooking();
$('photoBtn').onclick = () => $('photoInput').click();
$('photoQuickBtn').onclick = () => $('photoInput').click();
$('photoInput').onchange = (e) => {
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = () => { localStorage.setItem('salonMvpPhotoPlanning', reader.result); renderPhoto(); };
  reader.readAsDataURL(file);
};
$('blockRoomBtn').onclick = () => openBlockRoom();

function renderAll(){
  renderLoginUsers();
  if(db.currentUser) showScreen('appScreen');
  const u = currentUser() || db.users.admin;
  document.body.classList.toggle('is-admin', isAdmin());
  $('userRole').textContent = db.currentUser ? `${u.name} • ${u.role}` : 'Planning partagé';
  renderPlanning(); renderClients(); renderServices(); renderAccounts(); fillSelects(); renderPhoto();
}
function renderPhoto(){
  const img = localStorage.getItem('salonMvpPhotoPlanning');
  $('photoPreview').innerHTML = img ? `<img class="photo-thumb" src="${img}" alt="Photo planning papier">` : '<p class="tiny">Aucune photo planning papier pour le moment.</p>';
}
function renderPlanning(){
  document.querySelectorAll('#modeTabs button').forEach(b=>b.classList.toggle('active', b.dataset.mode===db.mode));
  const date = new Date(db.currentDate + 'T12:00');
  $('currentDateLabel').textContent = date.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  $('roomTabs').innerHTML = db.rooms.map(r=>`<button class="${r===db.currentRoom?'active':''}" data-room="${r}">${iconRoom(r)} ${r}</button>`).join('');
  document.querySelectorAll('#roomTabs button').forEach(b=>b.onclick=()=>{db.currentRoom=b.dataset.room; save(); renderPlanning();});
  if(db.mode==='month') return renderMonth();
  if(db.mode==='week') return renderWeek();
  renderDay();
}
function renderDay(){
  $('planningArea').innerHTML = '<div class="timeline" id="timeline"></div>';
  const startHour = 9, endHour = 19;
  let html = '';
  for(let h=startHour; h<=endHour; h++) html += `<div class="hour">${String(h).padStart(2,'0')}:00</div>`;
  $('timeline').innerHTML = html;
  const dayBookings = db.bookings.filter(b=>b.date===db.currentDate && b.room===db.currentRoom);
  dayBookings.forEach(addEventToTimeline);
}
function addEventToTimeline(b){
  const startHour = 9;
  const top = Math.max(0, (minutes(b.start) - startHour*60) * 72/60);
  const height = Math.max(50, b.duration * 72/60 - 6);
  const privateView = !canSeeDetails(b);
  const cls = b.status === 'blocked' ? 'block' : b.status === 'future' ? 'future' : privateView ? 'private' : (b.owner!==db.currentUser ? 'other' : '');
  const el = document.createElement('div');
  el.className = `event ${cls}`; el.style.top = `${top}px`; el.style.height = `${height}px`;
  el.innerHTML = `${renderEventTitle(b, privateView)}<span>${b.start} – ${timeFromMinutes(minutes(b.start)+b.duration)}</span>${actionsHtml(b)}`;
  $('timeline').appendChild(el);
  el.querySelectorAll('button').forEach(btn=>btn.onclick=(ev)=>{ev.stopPropagation(); handleEventAction(btn.dataset.action, b.id);});
}
function renderWeek(){
  const base = new Date(db.currentDate + 'T12:00');
  const monday = new Date(base); monday.setDate(base.getDate() - ((base.getDay()+6)%7));
  const days = [...Array(7)].map((_,i)=>{ const d=new Date(monday); d.setDate(monday.getDate()+i); return d.toISOString().slice(0,10); });
  $('planningArea').innerHTML = `<div class="week-grid">${days.map(d=>{
    const items = db.bookings.filter(b=>b.date===d && b.room===db.currentRoom).sort((a,b)=>a.start.localeCompare(b.start));
    return `<div class="week-card" onclick="selectDate('${d}')"><b>${new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'})}</b>${items.map(b=>`<p class="tiny">${b.start} • ${canSeeDetails(b)?client(b.clientId).name:'Réservé – '+db.users[b.owner].name} • ${b.duration} min</p>`).join('') || '<p class="tiny">Libre</p>'}</div>`;
  }).join('')}</div>`;
}
window.selectDate=(d)=>{ db.currentDate=d; db.mode='day'; save(); renderPlanning(); };
function renderMonth(){
  const d = new Date(db.currentDate+'T12:00');
  const first = new Date(d.getFullYear(), d.getMonth(), 1, 12);
  const start = new Date(first); start.setDate(first.getDate() - ((first.getDay()+6)%7));
  const cells = [...Array(42)].map((_,i)=>{ const x=new Date(start); x.setDate(start.getDate()+i); return x.toISOString().slice(0,10); });
  $('planningArea').innerHTML = `<div class="month-grid">${['L','M','M','J','V','S','D'].map(x=>`<b class="tiny">${x}</b>`).join('')}${cells.map(day=>{
    const count = db.bookings.filter(b=>b.date===day && (db.currentRoom==='Extérieur'?b.room==='Extérieur':b.room===db.currentRoom)).length;
    return `<div class="day-cell ${day===db.currentDate?'active':''}" onclick="selectDate('${day}')"><b>${Number(day.slice(8))}</b>${count?`<span class="dot"></span><p class="tiny">${count} résa</p>`:''}</div>`;
  }).join('')}</div>`;
}
function renderEventTitle(b, privateView){
  if(b.status === 'blocked') return `<b>🔒 Salle bloquée</b><span>${b.notes || 'Indisponible'}</span>`;
  if(privateView) return `<b>Réservé – ${db.users[b.owner]?.name || b.owner}</b><span>${b.room} • ${b.duration} min</span>`;
  return `<b>${client(b.clientId).name}</b><span>${service(b.serviceId).name} • ${db.users[b.owner]?.name || b.owner} • ${b.price || 0} €</span>`;
}
function actionsHtml(b){
  if(!isAdmin() && b.owner !== db.currentUser) return '';
  if(b.status === 'blocked') return `<div class="actions"><button data-action="edit">Modifier</button><button data-action="delete">Annuler</button></div>`;
  return `<div class="actions"><button data-action="end">Fin prestation</button><button data-action="edit">Modifier</button><button data-action="delete">Annuler</button></div>`;
}
function handleEventAction(action, id){
  const b = db.bookings.find(x=>x.id===id);
  if(action==='delete'){ if(confirm('Annuler cette réservation ?')){ db.bookings = db.bookings.filter(x=>x.id!==id); save(); renderAll(); }}
  if(action==='edit') openBooking(b);
  if(action==='end') openNextProposal(b);
}
function iconRoom(r){ return r==='Salle Ongles'?'💅':r==='Salle Ongles 2'?'💅²':r==='Salle Noire'?'👁':r==='Baby Spa'?'🛁':'☀️'; }

function renderClients(){
  $('clientList').innerHTML = db.clients.map(c=>{
    const s = service(c.defaultService);
    const future = db.bookings.filter(b=>b.clientId===c.id && b.status==='future').length;
    const hist = db.bookings.filter(b=>b.clientId===c.id).length;
    return `<div class="list-item" onclick="editClient('${c.id}')"><div class="row"><b>${c.name}</b><span class="badge">${c.frequency ? 'Tous les '+c.frequency+' jours':'Sans habitude'}</span></div><p class="tiny">${c.phone || ''} ${c.email ? '• '+c.email : ''}</p><p>${s.name} • ${db.users[c.defaultOwner]?.name || 'Julie'} • salle auto</p><p class="tiny">Historique : ${hist} RDV • Prochains proposés/validés : ${future}</p></div>`;
  }).join('');
}
window.editClient = (id) => openClient(db.clients.find(c=>c.id===id));
$('newClientBtn').onclick=()=>openClient();

function renderServices(){
  $('serviceList').innerHTML = db.services.map(s=>`<div class="list-item" onclick="editService('${s.id}')"><div class="row"><b>${s.name}</b><span class="badge">${s.room}</span></div><p>${s.duration} min • ${s.price || 0} €</p></div>`).join('');
}
window.editService = (id) => openService(db.services.find(s=>s.id===id));
$('newServiceBtn').onclick=()=>openService();

function renderAccounts(){
  const visibleBookings = db.bookings.filter(b=>isAdmin() || b.owner===db.currentUser);
  const total = visibleBookings.reduce((sum,b)=>sum+(b.status==='blocked'?0:Number(b.price||0)),0);
  const done = visibleBookings.filter(b=>b.status==='confirmed').length;
  const future = visibleBookings.filter(b=>b.status==='future').length;
  $('moneySummary').innerHTML = `<div class="summary"><span class="tiny">CA visible</span><strong>${total} €</strong></div><div class="summary"><span class="tiny">RDV</span><strong>${done}</strong></div><div class="summary"><span class="tiny">À venir</span><strong>${future}</strong></div><div class="summary"><span class="tiny">Profil</span><strong>${currentUser()?.name || ''}</strong></div>`;

  if(isAdmin()){
    const collaboratorAccounts = Object.entries(db.users).filter(([key,u]) => u.role === 'collaboratrice');
    $('userList').innerHTML = collaboratorAccounts.map(([key,u])=>{
      const bookings = db.bookings.filter(b=>b.owner===key);
      const ca = bookings.reduce((sum,b)=>sum+(b.status==='blocked'?0:Number(b.price||0)),0);
      const future = bookings.filter(b=>b.status==='future').length;
      const confirmed = bookings.filter(b=>b.status==='confirmed').length;
      return `<div class="list-item"><div class="row"><b>${u.name}</b><span class="badge">Compte collaboratrice</span></div><p class="tiny">Identifiant : ${key}</p><p class="tiny">CA : ${ca} € • RDV faits : ${confirmed} • RDV à venir : ${future}</p><div class="actions"><button onclick="openUser('${key}')">Modifier</button><button onclick="resetPassword('${key}')">Réinitialiser MDP</button><button onclick="makeResetLink('${key}')">Lien reset</button></div></div>`;
    }).join('') + (db.resetLinks.filter(l=>db.users[l.user]?.role==='collaboratrice').length?`<div class="soft-card"><b>Liens de réinitialisation générés</b>${db.resetLinks.filter(l=>db.users[l.user]?.role==='collaboratrice').slice(-3).map(l=>`<p class="tiny">${l.user} : ${l.link}</p>`).join('')}</div>`:'');
  } else {
    const key = db.currentUser;
    const u = currentUser();
    $('userList').innerHTML = `<div class="list-item"><div class="row"><b>Mon profil</b><span class="badge">Compte personnel</span></div><p class="tiny">Identifiant : ${key}</p><p class="tiny">Tu peux modifier ton nom affiché et ton mot de passe de connexion.</p><div class="actions"><button onclick="openUser('${key}')">Modifier mon profil</button></div></div>`;
  }
}
$('newUserBtn').onclick=()=>openUser();
window.openUser=(key)=>{
  const canOpen = isAdmin() || key === db.currentUser;
  if(!canOpen) return;
  const u = key?db.users[key]:null;
  $('userKey').value=key||'';
  $('userLogin').value=key||'';
  $('userLogin').readOnly=!!key || !isAdmin();
  $('userName').value=u?.name||'';
  $('userRoleSelect').value=u?.role||'collaboratrice';
  $('userRoleSelect').disabled = !isAdmin();
  $('userPassword').value=u?.password||'demo';
  $('userDialog').showModal();
};
$('userForm').onsubmit=(e)=>{
  e.preventDefault();
  const old=$('userKey').value;
  const key=($('userLogin').value||'').toLowerCase().trim();
  if(!isAdmin()){
    if(old !== db.currentUser) return;
    db.users[old].name = $('userName').value;
    db.users[old].password = $('userPassword').value || db.users[old].password || 'demo';
    save(); $('userDialog').close(); renderAll(); return;
  }
  db.users[key]={name:$('userName').value, role:$('userRoleSelect').value, password:$('userPassword').value||'demo'};
  if(old && old!==key) delete db.users[old];
  save(); $('userDialog').close(); renderAll();
};
window.resetPassword=(key)=>{ if(!isAdmin() || db.users[key]?.role !== 'collaboratrice') return; db.users[key].password='demo'; save(); alert('Mot de passe remis à demo pour '+db.users[key].name); renderAccounts(); };
window.makeResetLink=(key)=>{ if(!isAdmin() || db.users[key]?.role !== 'collaboratrice') return; const link='reset-'+key+'-'+uid(); db.resetLinks.push({user:key,link,date:new Date().toLocaleString('fr-FR')}); save(); alert('Lien généré : '+link); renderAccounts(); };

function fillSelects(){
  $('bookingClient').innerHTML = db.clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('bookingService').innerHTML = db.services.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  $('clientDefaultService').innerHTML = db.services.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  const owners = Object.entries(db.users).filter(([k,u])=>u.role==='collaboratrice');
  $('bookingOwner').innerHTML = owners.map(([k,u])=>`<option value="${k}">${u.name}</option>`).join('');
  $('clientDefaultOwner').innerHTML = owners.map(([k,u])=>`<option value="${k}">${u.name}</option>`).join('');
  $('serviceRoom').innerHTML = db.rooms.map(r=>`<option>${r}</option>`).join('');
}
function refreshBookingRoom(){
  const s = service($('bookingService').value);
  const owner = $('bookingOwner').value;
  $('bookingDuration').value = s.duration;
  $('bookingPrice').value = s.price || 0;
  $('bookingRoom').value = resolveRoom(s.id, owner);
}
$('bookingService').onchange = refreshBookingRoom;
$('bookingOwner').onchange = refreshBookingRoom;

function openBooking(b){
  fillSelects(); $('bookingError').textContent='';
  $('bookingTitle').textContent = b ? 'Modifier réservation' : 'Nouvelle réservation';
  $('bookingId').value = b?.id || '';
  $('bookingClient').innerHTML = db.clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('bookingClient').value = b?.clientId || db.clients[0].id;
  $('bookingOwner').value = b?.owner || (isAdmin()?'julie':db.currentUser);
  $('bookingService').value = b?.serviceId || db.services[0].id;
  $('bookingDate').value = b?.date || db.currentDate;
  $('bookingTime').value = b?.start || '10:00';
  $('bookingDuration').value = b?.duration || service($('bookingService').value).duration;
  $('bookingPrice').value = b?.price ?? service($('bookingService').value).price ?? 0;
  $('bookingRoom').value = b?.room || resolveRoom($('bookingService').value, $('bookingOwner').value);
  $('bookingNotes').value = b?.notes || '';
  $('bookingDialog').showModal();
}
$('bookingForm').onsubmit = (e) => {
  e.preventDefault();
  const id = $('bookingId').value || uid();
  const s = service($('bookingService').value);
  const owner = $('bookingOwner').value;
  const booking = { id, clientId:$('bookingClient').value, owner, serviceId:s.id, date:$('bookingDate').value, start:$('bookingTime').value, duration:Number($('bookingDuration').value), room:resolveRoom(s.id, owner), price:Number($('bookingPrice').value || 0), notes:$('bookingNotes').value, status:'confirmed' };
  const conflict = findConflict(booking, id);
  if(conflict){ $('bookingError').textContent = `Impossible : ${booking.room} est déjà prise de ${conflict.start} à ${timeFromMinutes(minutes(conflict.start)+conflict.duration)}.`; return; }
  const index = db.bookings.findIndex(b=>b.id===id);
  if(index>=0) db.bookings[index]=booking; else db.bookings.push(booking);
  save(); $('bookingDialog').close(); db.currentDate=booking.date; db.currentRoom=booking.room; renderAll();
};
function openBlockRoom(){
  fillSelects();
  $('bookingTitle').textContent = 'Bloquer une salle';
  $('bookingId').value = uid(); $('bookingClient').innerHTML = '<option value="block">Salle bloquée</option>';
  $('bookingOwner').innerHTML = '<option value="admin">Admin</option>';
  $('bookingService').innerHTML = '<option value="block">Indisponible</option>';
  $('bookingDate').value = db.currentDate; $('bookingTime').value = '14:00'; $('bookingDuration').value = 120; $('bookingPrice').value = 0; $('bookingRoom').value = db.currentRoom==='Extérieur'?'Salle Ongles':db.currentRoom; $('bookingNotes').value='Formation équipe'; $('bookingError').textContent='';
  $('bookingDialog').showModal();
};

function findConflict(newB, ignoreId){
  if(newB.room === 'Extérieur') return null;
  const a1 = minutes(newB.start), a2 = a1 + newB.duration;
  return db.bookings.find(b => b.id!==ignoreId && b.date===newB.date && b.room===newB.room && overlaps(a1,a2,minutes(b.start),minutes(b.start)+b.duration));
}
function overlaps(a1,a2,b1,b2){ return a1 < b2 && b1 < a2; }

function openClient(c){
  fillSelects(); $('clientId').value=c?.id||''; $('clientName').value=c?.name||''; $('clientPhone').value=c?.phone||''; $('clientEmail').value=c?.email||''; $('clientFrequency').value=String(c?.frequency ?? 21); $('clientDefaultService').value=c?.defaultService||db.services[0].id; $('clientDefaultOwner').value=c?.defaultOwner||'julie'; $('clientNotes').value=c?.notes||'';
  if(c){ const hist=db.bookings.filter(b=>b.clientId===c.id).sort((a,b)=>b.date.localeCompare(a.date)); $('clientHistory').innerHTML = `<b>Historique</b>${hist.map(b=>`<p class="tiny">${b.date} ${b.start} • ${service(b.serviceId).name} • ${b.room}</p>`).join('') || '<p class="tiny">Aucun rendez-vous</p>'}`; } else $('clientHistory').innerHTML='';
  $('clientDialog').showModal();
}
$('clientForm').onsubmit=(e)=>{e.preventDefault(); const id=$('clientId').value||uid(); const c={id,name:$('clientName').value,phone:$('clientPhone').value,email:$('clientEmail').value,frequency:Number($('clientFrequency').value),defaultService:$('clientDefaultService').value,defaultOwner:$('clientDefaultOwner').value,notes:$('clientNotes').value}; const i=db.clients.findIndex(x=>x.id===id); if(i>=0) db.clients[i]=c; else db.clients.push(c); save(); $('clientDialog').close(); renderAll();};
function openService(s){ fillSelects(); $('serviceId').value=s?.id||''; $('serviceName').value=s?.name||''; $('serviceDuration').value=s?.duration||60; $('servicePrice').value=s?.price||0; $('serviceRoom').value=s?.room||'Salle Ongles'; $('serviceDialog').showModal(); }
$('serviceForm').onsubmit=(e)=>{e.preventDefault(); const id=$('serviceId').value||uid(); const s={id,name:$('serviceName').value,duration:Number($('serviceDuration').value),price:Number($('servicePrice').value),room:$('serviceRoom').value}; const i=db.services.findIndex(x=>x.id===id); if(i>=0) db.services[i]=s; else db.services.push(s); save(); $('serviceDialog').close(); renderAll();};

function openNextProposal(b){
  const c = client(b.clientId); const s = service(b.serviceId);
  const freq = c.frequency || 21;
  const proposed = addDays(b.date, freq);
  $('nextSummary').innerHTML = `<b>${c.name}</b><p>${s.name} terminé • habitude : tous les ${freq} jours</p><p>Salle proposée : ${resolveRoom(s.id, b.owner)} • ${db.users[b.owner]?.name || b.owner}</p><p>Cette proposition est visible pour la collaboratrice, pas envoyée automatiquement à la cliente.</p>`;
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
  db.bookings.push(next); save(); $('nextDialog').close(); db.currentDate = next.date; db.currentRoom = next.room; db.mode='day'; renderAll();
};
$('skipNextBtn').onclick=()=> $('nextDialog').close();
$('modifyNextBtn').onclick=()=> $('nextDialog').close();
