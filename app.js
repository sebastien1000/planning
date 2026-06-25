const state = {
  users: [
    { username: "admin", password: "Admin2026!", name: "Administrateur", role: "Acces total", avatar: "A", isAdmin: true },
    { username: "julie", password: "Julie2026!", name: "Julie", role: "Onglerie et epilation", avatar: "J", isAdmin: false },
    { username: "marion", password: "Marion2026!", name: "Marion", role: "Tatouage, cils, baby spa", avatar: "M", isAdmin: false }
  ],
  staff: [
    { id: "julie", name: "Julie", avatar: "J", color: "#cc7c90" },
    { id: "marion", name: "Marion", avatar: "M", color: "#b66b87" },
    { id: "external", name: "Exterieur", avatar: "E", color: "#8cb38f" }
  ],
  services: [
    { id: "ongles", name: "Pose ongles", duration: 90, price: 55, room: "ongles" },
    { id: "epilation", name: "Epilation", duration: 45, price: 30, room: "noire" },
    { id: "tatouage", name: "Tatouage", duration: 120, price: 90, room: "noire" },
    { id: "cils", name: "Pose de cils", duration: 75, price: 65, room: "noire" },
    { id: "babyspa", name: "Baby spa", duration: 60, price: 70, room: "noire" },
    { id: "domicile", name: "Prestation exterieure", duration: 90, price: 80, room: "none" }
  ],
  rooms: [
    { id: "ongles", name: "Salle Ongles", note: "Bureau Julie + extension Marion" },
    { id: "noire", name: "Salle Noire", note: "Tatouage, epilation, cils, baby spa" },
    { id: "none", name: "Sans salle", note: "Prestation exterieure ou hors site" }
  ],
  bookings: [
    {
      id: 1,
      staffId: "julie",
      serviceId: "ongles",
      kind: "room",
      client: "Camille",
      date: "2026-06-24",
      start: "09:00",
      duration: 90,
      roomId: "ongles",
      price: 55,
      notes: ""
    },
    {
      id: 2,
      staffId: "marion",
      serviceId: "tatouage",
      kind: "room",
      client: "Laura",
      date: "2026-06-24",
      start: "11:00",
      duration: 120,
      roomId: "noire",
      price: 90,
      notes: ""
    },
    {
      id: 3,
      staffId: "marion",
      serviceId: "babyspa",
      kind: "room",
      client: "Bebe Noah",
      date: "2026-06-24",
      start: "15:00",
      duration: 60,
      roomId: "noire",
      price: 70,
      notes: ""
    },
    {
      id: 4,
      staffId: "external",
      serviceId: "domicile",
      kind: "external",
      client: "Sophie",
      date: "2026-06-24",
      start: "16:30",
      duration: 90,
      roomId: "none",
      price: 80,
      notes: "Deplacement"
    }
  ],
  currentUser: null,
  viewMode: "week",
  editingBookingId: null,
  lastTapBookingId: null,
  lastTapAt: 0,
  forgotMode: false
};

const refs = {};
const STORAGE_KEYS = {
  rememberedLogin: "planning-salon-remembered-login",
  users: "planning-salon-users"
};

document.addEventListener("DOMContentLoaded", () => {
  loadStoredUsers();
  bindRefs();
  renderLoginCards();
  populateStaffOptions();
  populateServiceOptions();
  populateAdminUserOptions();
  setDefaultDates();
  attachEvents();
  hydrateRememberedLogin();
  updateAutoHint();
});

function bindRefs() {
  refs.loginScreen = document.getElementById("login-screen");
  refs.appScreen = document.getElementById("app-screen");
  refs.loginCards = document.getElementById("login-cards");
  refs.loginForm = document.getElementById("login-form");
  refs.username = document.getElementById("username");
  refs.password = document.getElementById("password");
  refs.rememberLogin = document.getElementById("remember-login");
  refs.forgotPasswordBtn = document.getElementById("forgot-password-btn");
  refs.forgotPasswordBox = document.getElementById("forgot-password-box");
  refs.welcomeRole = document.getElementById("welcome-role");
  refs.welcomeName = document.getElementById("welcome-name");
  refs.logoutBtn = document.getElementById("logout-btn");
  refs.tabs = [...document.querySelectorAll(".tab")];
  refs.tabPanels = [...document.querySelectorAll(".tab-panel")];
  refs.scheduleDate = document.getElementById("schedule-date");
  refs.rangeLabel = document.getElementById("range-label");
  refs.plannerLegend = document.getElementById("planner-legend");
  refs.plannerSummary = document.getElementById("planner-summary");
  refs.plannerGrid = document.getElementById("planner-grid");
  refs.viewButtons = [...document.querySelectorAll(".view-btn")];
  refs.prevRangeBtn = document.getElementById("prev-range-btn");
  refs.quickCameraBtn = document.getElementById("quick-camera-btn");
  refs.nextRangeBtn = document.getElementById("next-range-btn");
  refs.roomStatus = document.getElementById("room-status");
  refs.staffSelect = document.getElementById("staff-select");
  refs.serviceSelect = document.getElementById("service-select");
  refs.bookingForm = document.getElementById("booking-form");
  refs.entryKind = document.getElementById("entry-kind");
  refs.bookingDate = document.getElementById("booking-date");
  refs.bookingTime = document.getElementById("booking-time");
  refs.clientName = document.getElementById("client-name");
  refs.bookingPrice = document.getElementById("booking-price");
  refs.bookingNotes = document.getElementById("booking-notes");
  refs.autoRoomHint = document.getElementById("auto-room-hint");
  refs.photoInput = document.getElementById("photo-input");
  refs.photoPreview = document.getElementById("photo-preview");
  refs.editBanner = document.getElementById("edit-banner");
  refs.cancelEditBtn = document.getElementById("cancel-edit-btn");
  refs.quickServices = document.getElementById("quick-services");
  refs.submitBookingBtn = document.getElementById("submit-booking-btn");
  refs.statServices = document.getElementById("stat-services");
  refs.statRevenue = document.getElementById("stat-revenue");
  refs.statTopService = document.getElementById("stat-top-service");
  refs.moneyList = document.getElementById("money-list");
  refs.serviceForm = document.getElementById("service-form");
  refs.staffForm = document.getElementById("staff-form");
  refs.newServiceName = document.getElementById("new-service-name");
  refs.newServiceDuration = document.getElementById("new-service-duration");
  refs.newServicePrice = document.getElementById("new-service-price");
  refs.newServiceRoom = document.getElementById("new-service-room");
  refs.newStaffName = document.getElementById("new-staff-name");
  refs.newStaffRole = document.getElementById("new-staff-role");
  refs.newStaffAvatar = document.getElementById("new-staff-avatar");
  refs.adminPasswordForm = document.getElementById("admin-password-form");
  refs.adminUserSelect = document.getElementById("admin-user-select");
  refs.adminNewPassword = document.getElementById("admin-new-password");
  refs.resetLinkForm = document.getElementById("reset-link-form");
  refs.resetUserSelect = document.getElementById("reset-user-select");
  refs.resetLinkBox = document.getElementById("reset-link-box");
  refs.adminBookings = document.getElementById("admin-bookings");
  refs.adminOnly = [...document.querySelectorAll(".admin-only")];
}

function attachEvents() {
  refs.loginForm.addEventListener("submit", handleLogin);
  refs.forgotPasswordBtn.addEventListener("click", toggleForgotPassword);
  refs.logoutBtn.addEventListener("click", logout);
  refs.tabs.forEach((tab) => tab.addEventListener("click", () => showTab(tab.dataset.tab)));
  refs.scheduleDate.addEventListener("change", renderApp);
  refs.viewButtons.forEach((button) => button.addEventListener("click", () => setViewMode(button.dataset.view)));
  refs.prevRangeBtn.addEventListener("click", () => moveRange(-1));
  refs.quickCameraBtn.addEventListener("click", openQuickCamera);
  refs.nextRangeBtn.addEventListener("click", () => moveRange(1));
  refs.serviceSelect.addEventListener("change", syncServiceDefaults);
  refs.entryKind.addEventListener("change", updateAutoHint);
  refs.staffSelect.addEventListener("change", updateAutoHint);
  refs.bookingForm.addEventListener("submit", createBooking);
  refs.photoInput.addEventListener("change", previewPhoto);
  refs.cancelEditBtn.addEventListener("click", resetBookingForm);
  refs.serviceForm.addEventListener("submit", addService);
  refs.staffForm.addEventListener("submit", addStaff);
  refs.adminPasswordForm.addEventListener("submit", updateUserPassword);
  refs.resetLinkForm.addEventListener("submit", generateResetLink);
}

function renderLoginCards() {
  refs.loginCards.innerHTML = state.users
    .filter((user) => !user.isAdmin)
    .map(
      (user) => `
        <article class="card login-card">
          <div class="avatar">${user.avatar}</div>
          <div>
            <strong>${user.name}</strong>
            <div class="login-note">${user.username}</div>
          </div>
        </article>
      `
    )
    .join("");
}

function populateStaffOptions() {
  refs.staffSelect.innerHTML = state.staff
    .map((staff) => `<option value="${staff.id}">${staff.name}</option>`)
    .join("");
}

function populateServiceOptions() {
  refs.serviceSelect.innerHTML = state.services
    .map((service) => `<option value="${service.id}">${service.name}</option>`)
    .join("");
  renderQuickServices();
  syncServiceDefaults();
}

function populateAdminUserOptions() {
  const options = state.users
    .filter((user) => !user.isAdmin)
    .map((user) => `<option value="${user.username}">${user.name}</option>`)
    .join("");
  if (refs.adminUserSelect) {
    refs.adminUserSelect.innerHTML = options;
  }
  if (refs.resetUserSelect) {
    refs.resetUserSelect.innerHTML = options;
  }
}

function setDefaultDates() {
  const today = "2026-06-24";
  refs.scheduleDate.value = today;
  refs.bookingDate.value = today;
  refs.bookingTime.value = "09:00";
}

function handleLogin(event) {
  event.preventDefault();
  const user = state.users.find(
    (item) => item.username === refs.username.value.trim().toLowerCase() && item.password === refs.password.value
  );

  if (!user) {
    alert("Identifiants invalides.");
    return;
  }

  state.currentUser = user;
  persistRememberedLogin(user.username, refs.password.value, refs.rememberLogin.checked);
  refs.loginForm.reset();
  refs.rememberLogin.checked = false;
  refs.loginScreen.classList.remove("active");
  refs.appScreen.classList.add("active");
  refs.welcomeRole.textContent = user.role;
  refs.welcomeName.textContent = `Bonjour ${user.name}`;
  refs.adminOnly.forEach((node) => node.classList.toggle("hidden", !user.isAdmin));
  showTab("planning-tab");
  renderApp();
}

function logout() {
  state.currentUser = null;
  refs.appScreen.classList.remove("active");
  refs.loginScreen.classList.add("active");
  hydrateRememberedLogin();
}

function showTab(tabId) {
  refs.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === tabId));
  refs.tabPanels.forEach((panel) => panel.classList.toggle("active", panel.id === tabId));
}

function renderApp() {
  renderPlannerLegend();
  renderPlannerSummary();
  renderPlanner();
  renderRooms();
  renderStats();
  renderAdmin();
}

function renderPlannerLegend() {
  refs.plannerLegend.innerHTML = [
    buildLegendItem("Julie", "Principale", findStaff("julie").color, "J"),
    buildLegendItem("Marion", "Collaboratrice", findStaff("marion").color, "M"),
    buildLegendItem("Exterieur", "Sans salle", findStaff("external").color, "E"),
    buildLegendItem("Libre", "Disponible", "#c9b7b2", "+")
  ].join("");
}

function renderPlannerSummary() {
  const dates = getVisibleDates();
  const inRange = state.bookings.filter((booking) => dates.includes(booking.date)).filter((booking) => canViewBooking(booking));
  const roomBookings = inRange.filter((booking) => booking.roomId !== "none");
  const externalBookings = inRange.filter((booking) => booking.kind === "external");

  refs.plannerSummary.innerHTML = `
    <article class="summary-item">
      <small>Reservations visibles</small>
      <strong>${inRange.length}</strong>
    </article>
    <article class="summary-item">
      <small>Reservations avec salle</small>
      <strong>${roomBookings.length}</strong>
    </article>
    <article class="summary-item">
      <small>Prestations exterieures</small>
      <strong>${externalBookings.length}</strong>
    </article>
  `;
}

function renderPlanner() {
  const dates = getVisibleDates();
  refs.rangeLabel.textContent = buildRangeLabel(dates);
  document.documentElement.style.setProperty("--cols", String(dates.length));

  if (state.viewMode === "month") {
    refs.plannerGrid.classList.add("month-mode");
    refs.plannerGrid.innerHTML = buildMonthBoard();
    attachEditableBookingEvents();
    attachDayNavigationEvents();
    return;
  }

  refs.plannerGrid.classList.remove("month-mode");

  const header = `
    <div class="planner-header-row">
      <div class="planner-corner">
        <strong>Salles</strong>
        <small>${state.viewMode === "day" ? "Jour" : state.viewMode === "week" ? "Semaine" : "Mois"}</small>
      </div>
      ${dates.map((date) => buildDateHeader(date)).join("")}
    </div>
  `;

  const roomRows = state.rooms.map((room) => {
    const cells = dates
      .map((date) => buildPlannerCell(room.id, date))
      .join("");

    return `
      <div class="planner-row">
        <div class="planner-room">
          <strong>${room.name}</strong>
          <small>${room.note}</small>
        </div>
        ${cells}
      </div>
    `;
  }).join("");

  refs.plannerGrid.innerHTML = header + roomRows;
  attachEditableBookingEvents();
  attachDayNavigationEvents();
}

function renderRooms() {
  const date = refs.scheduleDate.value;
  refs.roomStatus.innerHTML = state.rooms
    .map((room) => {
      const bookings = state.bookings
        .filter((booking) => booking.date === date && booking.roomId === room.id)
        .filter((booking) => canViewBooking(booking))
        .sort(sortByTime);
      const countLabel = bookings.length > 1 ? `${bookings.length} reservations` : `${bookings.length} reservation`;
      const tags = bookings.length
        ? bookings
            .map((booking) => {
              const staff = findStaff(booking.staffId);
              return `<span class="badge">${staff.name} · ${booking.start}-${calculateEndTime(booking.start, booking.duration)} · ${booking.duration} min</span>`;
            })
            .join("")
        : `<span class="badge good">Libre</span>`;

      return `
        <article class="room-card">
          <div class="room-left">
            <div>
              <strong>${room.name}</strong>
              <div class="money-subline">${room.note}</div>
              <div class="room-count">${bookings.length ? countLabel : "Aucune reservation"}</div>
              <div class="room-tags">${tags}</div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderStats() {
  const list = getBookingsForCurrentUser();
  const totalRevenue = list.reduce((sum, booking) => sum + booking.price, 0);
  const counts = new Map();

  list.forEach((booking) => {
    const serviceName = findService(booking.serviceId).name;
    counts.set(serviceName, (counts.get(serviceName) || 0) + 1);
  });

  const topService = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
  refs.statServices.textContent = String(list.length);
  refs.statRevenue.textContent = `${totalRevenue} EUR`;
  refs.statTopService.textContent = topService;

  const grouped = state.currentUser.isAdmin
    ? state.staff
        .filter((staff) => staff.id !== "external")
        .map((staff) => buildMoneyRow(staff.id, staff.name))
    : [buildMoneyRow(state.currentUser.username, state.currentUser.name)];

  refs.moneyList.innerHTML = grouped
    .map(
      (item) => `
        <article class="money-row">
          <div>
            <strong>${item.name}</strong>
            <div class="money-subline">${item.count} prestations</div>
          </div>
          <strong>${item.revenue} EUR</strong>
        </article>
      `
    )
    .join("");
}

function renderAdmin() {
  if (!state.currentUser?.isAdmin) {
    refs.adminBookings.innerHTML = "";
    return;
  }

  refs.adminBookings.innerHTML = state.bookings
    .slice()
    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`))
    .map((booking) => {
      const staff = findStaff(booking.staffId);
      const service = findService(booking.serviceId);
      const room = findRoom(booking.roomId);
      return `
        <article class="admin-item">
          <div>
            <strong>${booking.date} · ${booking.start} · ${staff.name}</strong>
            <div class="money-subline">${service.name} · ${room.name} · ${booking.price} EUR</div>
          </div>
          <div class="admin-actions">
            <button class="ghost-btn" data-fill-id="${booking.id}">Dupliquer</button>
            <button class="danger-btn" data-delete-id="${booking.id}">Supprimer</button>
          </div>
        </article>
      `;
    })
    .join("");

  refs.adminBookings.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => cancelBooking(Number(button.dataset.deleteId)));
  });

  refs.adminBookings.querySelectorAll("[data-fill-id]").forEach((button) => {
    button.addEventListener("click", () => duplicateToForm(Number(button.dataset.fillId)));
  });
}

function syncServiceDefaults() {
  const service = findService(refs.serviceSelect.value);
  if (!service) {
    return;
  }

  refs.bookingPrice.value = service.price;
  highlightQuickService(service.id);
  updateAutoHint();
}

function updateAutoHint() {
  const service = findService(refs.serviceSelect.value);
  if (!service) {
    refs.autoRoomHint.textContent = "";
    return;
  }

  const staff = findStaff(refs.staffSelect.value);
  const kind = refs.entryKind.value;
  const room = kind === "external" ? findRoom("none") : findRoom(service.room);
  const zoneText = room.id === "ongles"
    ? "Julie utilise surtout le bureau, Marion l'extension si disponible."
    : room.id === "noire"
      ? "Salle noire reservee automatiquement pour cette prestation."
      : "Pas de salle reservee pour une prestation exterieure.";

  refs.autoRoomHint.textContent =
    `${staff.name} · ${service.name} · ${service.duration} min · ${service.price} EUR · ${room.name}. ${zoneText}`;
}

function createBooking(event) {
  event.preventDefault();
  const service = findService(refs.serviceSelect.value);
  const kind = refs.entryKind.value;
  const roomId = kind === "external" ? "none" : service.room;
  const bookingId = state.editingBookingId || Date.now();
  const newBooking = {
    id: bookingId,
    staffId: refs.staffSelect.value,
    serviceId: service.id,
    kind,
    client: refs.clientName.value.trim(),
    date: refs.bookingDate.value,
    start: refs.bookingTime.value,
    duration: service.duration,
    roomId,
    price: Number(refs.bookingPrice.value),
    notes: refs.bookingNotes.value.trim()
  };

  if (kind === "room" && hasRoomConflict(newBooking, state.editingBookingId)) {
    alert("Cette salle est deja reservee sur ce creneau.");
    return;
  }

  if (state.editingBookingId) {
    const index = state.bookings.findIndex((booking) => booking.id === state.editingBookingId);
    state.bookings[index] = newBooking;
  } else {
    state.bookings.push(newBooking);
  }

  resetBookingForm();
  renderApp();
  showTab("planning-tab");
}

function cancelBooking(bookingId) {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking) {
    return;
  }

  const canDelete = state.currentUser.isAdmin || booking.staffId === state.currentUser.username;
  if (!canDelete) {
    alert("Vous pouvez annuler seulement vos propres reservations.");
    return;
  }

  state.bookings = state.bookings.filter((item) => item.id !== bookingId);
  renderApp();
}

function duplicateToForm(bookingId) {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking) {
    return;
  }

  state.editingBookingId = booking.id;
  refs.staffSelect.value = booking.staffId;
  refs.entryKind.value = booking.kind;
  refs.serviceSelect.value = booking.serviceId;
  refs.bookingDate.value = booking.date;
  refs.bookingTime.value = booking.start;
  refs.clientName.value = booking.client;
  refs.bookingPrice.value = booking.price;
  refs.bookingNotes.value = booking.notes;
  refs.editBanner.classList.remove("hidden");
  refs.submitBookingBtn.textContent = "Enregistrer les modifications";
  updateAutoHint();
  showTab("booking-tab");
}

function previewPhoto(event) {
  const [file] = event.target.files;
  if (!file) {
    refs.photoPreview.textContent = "Aucune photo chargee";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    refs.photoPreview.innerHTML = `<img src="${reader.result}" alt="Photo du planning">`;
    refs.bookingNotes.value = "Photo du planning papier prise avec l'application pour saisie manuelle.";
    if (state.currentUser) {
      showTab("booking-tab");
    }
  };
  reader.readAsDataURL(file);
}

function addService(event) {
  event.preventDefault();
  if (!state.currentUser?.isAdmin) {
    return;
  }

  const id = slugify(refs.newServiceName.value);
  state.services.push({
    id,
    name: refs.newServiceName.value.trim(),
    duration: Number(refs.newServiceDuration.value),
    price: Number(refs.newServicePrice.value),
    room: refs.newServiceRoom.value
  });
  refs.serviceForm.reset();
  populateServiceOptions();
}

function addStaff(event) {
  event.preventDefault();
  if (!state.currentUser?.isAdmin) {
    return;
  }

  const id = slugify(refs.newStaffName.value);
  state.staff.push({
    id,
    name: refs.newStaffName.value.trim(),
    avatar: refs.newStaffAvatar.value.trim().slice(0, 2).toUpperCase(),
    color: "#d998a7"
  });
  state.users.push({
    username: id,
    password: `${refs.newStaffName.value.trim()}2026!`,
    name: refs.newStaffName.value.trim(),
    role: refs.newStaffRole.value.trim(),
    avatar: refs.newStaffAvatar.value.trim().slice(0, 2).toUpperCase(),
    isAdmin: false
  });
  refs.staffForm.reset();
  persistUsers();
  renderLoginCards();
  populateStaffOptions();
  populateAdminUserOptions();
  renderApp();
}

function toggleForgotPassword() {
  state.forgotMode = !state.forgotMode;
  refs.forgotPasswordBox.classList.toggle("hidden", !state.forgotMode);
  if (!state.forgotMode) {
    refs.forgotPasswordBox.textContent = "Entrez votre identifiant puis demandez un lien de reinitialisation. L'administrateur peut aussi changer le mot de passe.";
    return;
  }

  const username = refs.username.value.trim().toLowerCase();
  if (!username) {
    refs.forgotPasswordBox.textContent = "Entrez d'abord l'identifiant pour demander un lien de reinitialisation.";
    return;
  }

  const user = state.users.find((item) => item.username === username);
  refs.forgotPasswordBox.textContent = user
    ? `Lien de demonstration pret pour ${user.name}. Demandez a l'administrateur de valider la reinitialisation.`
    : "Identifiant introuvable.";
}

function updateUserPassword(event) {
  event.preventDefault();
  if (!state.currentUser?.isAdmin) {
    return;
  }

  const user = state.users.find((item) => item.username === refs.adminUserSelect.value);
  if (!user) {
    return;
  }

  user.password = refs.adminNewPassword.value;
  persistUsers();
  refs.adminPasswordForm.reset();
  renderLoginCards();
  refs.resetLinkBox.classList.remove("hidden");
  refs.resetLinkBox.textContent = `Mot de passe mis a jour pour ${user.name}.`;
}

function generateResetLink(event) {
  event.preventDefault();
  if (!state.currentUser?.isAdmin) {
    return;
  }

  const user = state.users.find((item) => item.username === refs.resetUserSelect.value);
  if (!user) {
    return;
  }

  const token = Math.random().toString(36).slice(2, 10);
  const link = `https://salon-demo/reset-password?user=${user.username}&token=${token}`;
  refs.resetLinkBox.classList.remove("hidden");
  refs.resetLinkBox.textContent = `Lien de reinitialisation pour ${user.name} : ${link}`;
}

function getVisibleBookingsForDate(date) {
  return state.bookings.filter((booking) => {
    if (booking.date !== date) {
      return false;
    }

    return canViewBooking(booking);
  });
}

function getBookingsForCurrentUser() {
  if (state.currentUser.isAdmin) {
    return state.bookings.filter((booking) => booking.staffId !== "external");
  }

  return state.bookings.filter((booking) => booking.staffId === state.currentUser.username);
}

function hasRoomConflict(candidate, ignoredId = null) {
  return state.bookings.some((booking) => {
    if (ignoredId && booking.id === ignoredId) {
      return false;
    }

    if (booking.roomId !== candidate.roomId || booking.date !== candidate.date || booking.kind === "external") {
      return false;
    }

    const aStart = toMinutes(booking.start);
    const aEnd = aStart + booking.duration;
    const bStart = toMinutes(candidate.start);
    const bEnd = bStart + candidate.duration;
    return bStart < aEnd && aStart < bEnd;
  });
}

function buildMoneyRow(staffId, staffName) {
  const list = state.bookings.filter((booking) => booking.staffId === staffId);
  return {
    name: staffName,
    count: list.length,
    revenue: list.reduce((sum, booking) => sum + booking.price, 0)
  };
}

function findStaff(staffId) {
  return state.staff.find((staff) => staff.id === staffId) || state.staff[0];
}

function findService(serviceId) {
  return state.services.find((service) => service.id === serviceId) || state.services[0];
}

function findRoom(roomId) {
  return state.rooms.find((room) => room.id === roomId) || state.rooms[0];
}

function canViewBooking(booking) {
  if (state.currentUser.isAdmin) {
    return true;
  }

  return ["julie", "marion", "external"].includes(booking.staffId);
}

function setViewMode(mode) {
  state.viewMode = mode;
  refs.viewButtons.forEach((button) => button.classList.toggle("active", button.dataset.view === mode));
  renderApp();
}

function moveRange(direction) {
  const current = parseDate(refs.scheduleDate.value);
  if (state.viewMode === "day") {
    current.setDate(current.getDate() + direction);
  } else if (state.viewMode === "week") {
    current.setDate(current.getDate() + direction * 7);
  } else {
    current.setMonth(current.getMonth() + direction);
  }

  refs.scheduleDate.value = formatDate(current);
  renderApp();
}

function getVisibleDates() {
  const selected = parseDate(refs.scheduleDate.value);
  if (state.viewMode === "day") {
    return [formatDate(selected)];
  }

  if (state.viewMode === "week") {
    const start = getWeekStart(selected);
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return formatDate(day);
    });
  }

  const start = new Date(selected.getFullYear(), selected.getMonth(), 1);
  const daysInMonth = new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => {
    const day = new Date(start);
    day.setDate(index + 1);
    return formatDate(day);
  });
}

function buildRangeLabel(dates) {
  if (state.viewMode === "day") {
    return formatLongDate(dates[0]);
  }

  if (state.viewMode === "week") {
    return `${formatShortDate(dates[0])} au ${formatShortDate(dates[dates.length - 1])}`;
  }

  const sample = parseDate(dates[0]);
  return sample.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

function buildDateHeader(date) {
  const parsed = parseDate(date);
  const weekday = parsed.toLocaleDateString("fr-FR", { weekday: "short" });
  const day = parsed.toLocaleDateString("fr-FR", { day: "2-digit", month: state.viewMode === "month" ? "2-digit" : undefined });
  const todayClass = date === "2026-06-24" ? "today" : "";
  return `
    <div class="planner-date clickable ${todayClass}" data-open-date="${date}">
      <strong>${day}</strong>
      <small>${weekday}</small>
    </div>
  `;
}

function buildPlannerCell(roomId, date) {
  const bookings = state.bookings
    .filter((booking) => booking.roomId === roomId && booking.date === date)
    .filter((booking) => canViewBooking(booking))
    .sort(sortByTime);

  if (!bookings.length) {
    return `<div class="planner-cell"><div class="planner-empty">Libre</div></div>`;
  }

  return `
    <div class="planner-cell">
      ${bookings.map((booking) => buildBookingChip(booking)).join("")}
    </div>
  `;
}

function buildBookingChip(booking) {
  const staff = findStaff(booking.staffId);
  const service = findService(booking.serviceId);
  const ownsBooking = state.currentUser.isAdmin || booking.staffId === state.currentUser.username;
  const title = booking.kind === "external" ? "Exterieur" : staff.name;
  const detail = ownsBooking ? service.name : "Details prives";
  const timeText = `${booking.start} - ${calculateEndTime(booking.start, booking.duration)}`;
  const actionButtons = ownsBooking
    ? `
      <div class="booking-chip-actions">
        <button class="secondary-btn booking-action-btn" data-edit-id="${booking.id}">Modifier</button>
        <button class="ghost-btn booking-action-btn" data-cancel-id="${booking.id}">Annuler</button>
      </div>
    `
    : "";

  return `
    <article class="booking-chip ${booking.kind === "external" ? "external" : ""}">
      <div class="booking-chip-top">
        <div class="mini-avatar" style="background:${staff.color}">${staff.avatar}</div>
        <div>
          <strong>${title}</strong>
          <div class="booking-chip-time">${timeText}</div>
        </div>
      </div>
      <div class="booking-chip-duration">${booking.duration} min</div>
      <div class="booking-chip-meta">${detail} · ${booking.duration} min</div>
      ${actionButtons}
    </article>
  `;
}

function buildLegendItem(name, label, color, avatar) {
  return `
    <article class="legend-item">
      <div class="legend-avatar" style="background:${color}">${avatar}</div>
      <div>
        <strong>${name}</strong>
        <small>${label}</small>
      </div>
    </article>
  `;
}

function renderQuickServices() {
  refs.quickServices.innerHTML = state.services
    .filter((service) => service.id !== "domicile")
    .map((service) => `<button type="button" class="quick-service-btn" data-service-id="${service.id}">${service.name}</button>`)
    .join("");

  refs.quickServices.querySelectorAll("[data-service-id]").forEach((button) => {
    button.addEventListener("click", () => {
      refs.serviceSelect.value = button.dataset.serviceId;
      syncServiceDefaults();
    });
  });
}

function highlightQuickService(serviceId) {
  refs.quickServices.querySelectorAll("[data-service-id]").forEach((button) => {
    button.classList.toggle("active", button.dataset.serviceId === serviceId);
  });
}

function resetBookingForm() {
  state.editingBookingId = null;
  refs.bookingForm.reset();
  refs.editBanner.classList.add("hidden");
  refs.submitBookingBtn.textContent = "Enregistrer";
  refs.bookingDate.value = refs.scheduleDate.value;
  refs.bookingTime.value = "09:00";
  refs.photoPreview.innerHTML = "Aucune photo chargee";
  if (refs.serviceSelect.options.length) {
    refs.serviceSelect.selectedIndex = 0;
  }
  syncServiceDefaults();
}

function attachEditableBookingEvents() {
  refs.plannerGrid.querySelectorAll("[data-cancel-id]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      cancelBooking(Number(btn.dataset.cancelId));
    });
  });

  refs.plannerGrid.querySelectorAll("[data-edit-id]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      handleBookingEditGesture(Number(btn.dataset.editId));
    });
  });
}

function handleBookingEditGesture(bookingId) {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking) {
    return;
  }

  const canEdit = state.currentUser.isAdmin || booking.staffId === state.currentUser.username;
  if (!canEdit) {
    return;
  }

  duplicateToForm(bookingId);
}

function openQuickCamera() {
  showTab("booking-tab");
  refs.photoInput.click();
}

function buildMonthBoard() {
  const selected = parseDate(refs.scheduleDate.value);
  const start = new Date(selected.getFullYear(), selected.getMonth(), 1);
  const startOffset = (start.getDay() + 6) % 7;
  const gridStart = new Date(start);
  gridStart.setDate(start.getDate() - startOffset);
  const weekdays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const headers = weekdays.map((day) => `<div class="month-weekday">${day}</div>`).join("");
  const days = Array.from({ length: 42 }, (_, index) => {
    const current = new Date(gridStart);
    current.setDate(gridStart.getDate() + index);
    return buildMonthDayCell(current, selected.getMonth());
  }).join("");

  return `<div class="month-board">${headers}${days}</div>`;
}

function buildMonthDayCell(date, currentMonth) {
  const dateKey = formatDate(date);
  const bookings = state.bookings
    .filter((booking) => booking.date === dateKey)
    .filter((booking) => canViewBooking(booking))
    .sort(sortByTime);
  const isToday = dateKey === "2026-06-24";
  const outsideClass = date.getMonth() !== currentMonth ? "outside" : "";
  const todayClass = isToday ? "today" : "";
  const lines = bookings.length
    ? bookings.slice(0, 3).map((booking) => {
        const room = findRoom(booking.roomId);
        const staff = findStaff(booking.staffId);
        return `
          <div class="month-room-line">
            <span class="month-dot" style="background:${staff.color}"></span>
            <span>${room.name} · ${booking.start}</span>
          </div>
        `;
      }).join("")
    : `<div class="planner-empty">Libre</div>`;
  const extra = bookings.length > 3 ? `<div class="month-count">+${bookings.length - 3} autres</div>` : "";

  return `
    <article class="month-day clickable ${outsideClass} ${todayClass}" data-open-date="${dateKey}">
      <div class="month-day-head">
        <span class="month-day-number">${date.getDate()}</span>
        <span class="month-count">${bookings.length} rdv</span>
      </div>
      ${lines}
      ${extra}
    </article>
  `;
}

function attachDayNavigationEvents() {
  refs.plannerGrid.querySelectorAll("[data-open-date]").forEach((node) => {
    node.addEventListener("click", (event) => {
      if (event.target.closest("[data-booking-id]") || event.target.closest("[data-cancel-id]")) {
        return;
      }
      openDay(node.dataset.openDate);
    });
  });
}

function openDay(date) {
  refs.scheduleDate.value = date;
  setViewMode("day");
}

function persistRememberedLogin(username, password, shouldRemember) {
  if (!shouldRemember) {
    localStorage.removeItem(STORAGE_KEYS.rememberedLogin);
    return;
  }

  localStorage.setItem(STORAGE_KEYS.rememberedLogin, JSON.stringify({ username, password }));
}

function hydrateRememberedLogin() {
  const raw = localStorage.getItem(STORAGE_KEYS.rememberedLogin);
  if (!raw) {
    return;
  }

  try {
    const remembered = JSON.parse(raw);
    refs.username.value = remembered.username || "";
    refs.password.value = remembered.password || "";
    refs.rememberLogin.checked = Boolean(remembered.username);
  } catch {
    localStorage.removeItem(STORAGE_KEYS.rememberedLogin);
  }
}

function persistUsers() {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
}

function loadStoredUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) {
    return;
  }

  try {
    const storedUsers = JSON.parse(raw);
    if (Array.isArray(storedUsers) && storedUsers.length) {
      state.users = storedUsers;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEYS.users);
  }
}

function sortByTime(a, b) {
  return a.start.localeCompare(b.start);
}

function toMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function calculateEndTime(start, duration) {
  const total = toMinutes(start) + duration;
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  const minutes = String(total % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatLongDate(value) {
  return parseDate(value).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatShortDate(value) {
  return parseDate(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short"
  });
}

function getWeekStart(date) {
  const clone = new Date(date);
  const day = clone.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  clone.setDate(clone.getDate() + diff);
  return clone;
}
