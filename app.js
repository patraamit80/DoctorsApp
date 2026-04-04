// --- Data & State Management ---

// Mock Patient Data
const initialPatients = [
  { id: 'P0001', name: 'Ravi Kumar', age: 45, gender: 'Male', lastVisit: '2023-10-01', diagnosis: 'Hypertension', plan: '' },
  { id: 'P0002', name: 'Sunita Sharma', age: 34, gender: 'Female', lastVisit: '2023-10-12', diagnosis: 'Migraine', plan: '' }
];

let currentUser = null;
let currentPatientId = null;
let patients = [];
let appointmentRequests = [];
let visitingHours = "Mon, Wed, Fri: Morning 7:00 AM to 9:00 AM\nAlternate Days (Tue, Thu, Sat): Evening 7:00 PM to 10:00 PM";

// Initialize data from local storage or set defaults
function initData() {
  const storedPatients = localStorage.getItem('ms_patients');
  if (storedPatients) patients = JSON.parse(storedPatients);
  else { patients = [...initialPatients]; savePatients(); }

  const storedReqs = localStorage.getItem('ms_requests');
  if (storedReqs) appointmentRequests = JSON.parse(storedReqs);

  const storedHours = localStorage.getItem('ms_visiting_hours');
  if (storedHours) visitingHours = storedHours;
  updateVisitingHoursDisplay();
}

function updateVisitingHoursDisplay() {
  const homeVisitingTime = document.getElementById('home-visiting-time');
  if (homeVisitingTime) {
    homeVisitingTime.innerHTML = `<div class="text-muted font-bold text-primary" style="white-space: pre-wrap;">${visitingHours}</div>`;
  }
}

function savePatients() { localStorage.setItem('ms_patients', JSON.stringify(patients)); }
function saveRequests() { localStorage.setItem('ms_requests', JSON.stringify(appointmentRequests)); updateRequestsCounter(); }
function generateId() { return 'P' + String(patients.length + 1).padStart(4, '0'); }

// --- DOM Elements ---
const views = {
  role: document.getElementById('role-view'),
  auth: document.getElementById('auth-view'),
  patientPortal: document.getElementById('patient-portal-view'),
  dashboard: document.getElementById('dashboard-view')
};

const forms = {
  login: document.getElementById('login-form'),
  signup: document.getElementById('signup-form'),
  newPatient: document.getElementById('new-patient-form'),
  existingPatient: document.getElementById('existing-patient-form'),
  addPatient: document.getElementById('add-patient-form')
};

const ui = {
  toast: document.getElementById('toast'),
  patientList: document.getElementById('patient-list'),
  requestList: document.getElementById('request-list'),
  reqCount: document.getElementById('req-count'),
  tabPatients: document.getElementById('tab-patients'),
  tabRequests: document.getElementById('tab-requests'),
  tabSettings: document.getElementById('tab-settings'),
  patientsTools: document.getElementById('patients-tools'),
  searchPatients: document.getElementById('search-patients'),

  // Modals
  addPatientModal: document.getElementById('add-patient-modal'),
  openAddPatientModal: document.getElementById('open-add-patient-modal'),

  // Detail Panel
  noSelectionState: document.getElementById('no-selection-state'),
  patientInfoState: document.getElementById('patient-info-state'),

  // Values
  detailName: document.getElementById('detail-name'),
  detailAgeGender: document.getElementById('detail-age-gender'),
  detailId: document.getElementById('detail-id'),
  detailLastVisit: document.getElementById('detail-last-visit'),
  detailDiagnosis: document.getElementById('detail-diagnosis'),
  treatmentEditor: document.getElementById('treatment-editor'),
  settingsPanel: document.getElementById('settings-panel'),
  editVisitingHours: document.getElementById('edit-visiting-hours'),
  saveSettingsBtn: document.getElementById('save-settings-btn'),
}

window.switchView = function (viewName) {
  Object.values(views).forEach(v => { v.classList.remove('active'); v.classList.add('hidden'); });
  if (views[viewName]) { views[viewName].classList.remove('hidden'); views[viewName].classList.add('active'); }
}
window.closeModal = function (id) { document.getElementById(id).classList.add('hidden'); }
window.openModal = function (id) { document.getElementById(id).classList.remove('hidden'); }

function showToast(message) {
  ui.toast.textContent = message; ui.toast.classList.remove('hidden');
  setTimeout(() => ui.toast.classList.add('hidden'), 3500);
}

// --- Auth & Roles ---
document.getElementById('btn-patient-role').addEventListener('click', () => switchView('patientPortal'));
document.getElementById('btn-doctor-role').addEventListener('click', () => switchView('auth'));

document.getElementById('go-to-signup').addEventListener('click', (e) => { e.preventDefault(); forms.login.classList.add('hidden'); forms.signup.classList.remove('hidden'); });
document.getElementById('go-to-login').addEventListener('click', (e) => { e.preventDefault(); forms.signup.classList.add('hidden'); forms.login.classList.remove('hidden'); });

forms.signup.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('signup-id').value;
  const users = JSON.parse(localStorage.getItem('ms_users') || '{}');
  if (users[id]) return showToast('Doctor ID already exists!');
  users[id] = { name: document.getElementById('signup-name').value, password: document.getElementById('signup-password').value };
  localStorage.setItem('ms_users', JSON.stringify(users));
  showToast('Account created! Please sign in.');
  forms.signup.classList.add('hidden'); forms.login.classList.remove('hidden');
});

forms.login.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('login-id').value;
  const user = JSON.parse(localStorage.getItem('ms_users') || '{}')[id];
  if (user && user.password === document.getElementById('login-password').value) {
    currentUser = { id, name: user.name };
    localStorage.setItem('ms_current_user', JSON.stringify(currentUser));
    loadDashboard();
  } else showToast('Invalid credentials!');
});

document.getElementById('logout-btn').addEventListener('click', () => {
  currentUser = null; localStorage.removeItem('ms_current_user');
  switchView('role');
});

// --- Patient Portal ---
forms.newPatient.addEventListener('submit', (e) => {
  e.preventDefault();
  const req = {
    id: 'REQ_' + Date.now(),
    type: 'new',
    name: document.getElementById('np-name').value,
    age: document.getElementById('np-age').value,
    gender: document.getElementById('np-gender').value,
    issue: document.getElementById('np-issue').value,
    date: new Date().toLocaleDateString()
  };
  appointmentRequests.push(req);
  saveRequests();
  showToast('Appointment request sent! A doctor will review it soon.');
  forms.newPatient.reset();
});

forms.existingPatient.addEventListener('submit', (e) => {
  e.preventDefault();
  const req = {
    id: 'REQ_' + Date.now(),
    type: 'existing',
    patientId: document.getElementById('ep-id').value,
    issue: document.getElementById('ep-issue').value,
    date: new Date().toLocaleDateString()
  };
  appointmentRequests.push(req);
  saveRequests();
  showToast('Follow up request sent! A doctor will review it soon.');
  forms.existingPatient.reset();
});

// --- Dashboard ---
function loadDashboard() {
  document.getElementById('doctor-name-display').textContent = currentUser.name;
  document.getElementById('print-doctor-name').textContent = currentUser.name;
  document.getElementById('print-date').textContent = new Date().toLocaleDateString();
  updateRequestsCounter();
  renderPatientList();
  renderRequestList();
  currentPatientId = null;
  updateDetailPanel();
  switchView('dashboard');
}

ui.tabPatients.addEventListener('click', () => {
  ui.tabPatients.classList.add('active'); ui.tabRequests.classList.remove('active'); ui.tabSettings.classList.remove('active');
  ui.patientList.classList.remove('hidden'); ui.requestList.classList.add('hidden'); ui.settingsPanel.classList.add('hidden');
  ui.patientsTools.classList.remove('hidden');
});
ui.tabRequests.addEventListener('click', () => {
  ui.tabRequests.classList.add('active'); ui.tabPatients.classList.remove('active'); ui.tabSettings.classList.remove('active');
  ui.requestList.classList.remove('hidden'); ui.patientList.classList.add('hidden'); ui.settingsPanel.classList.add('hidden');
  ui.patientsTools.classList.add('hidden');
});
ui.tabSettings.addEventListener('click', () => {
  ui.tabSettings.classList.add('active'); ui.tabPatients.classList.remove('active'); ui.tabRequests.classList.remove('active');
  ui.settingsPanel.classList.remove('hidden'); ui.patientList.classList.add('hidden'); ui.requestList.classList.add('hidden');
  ui.patientsTools.classList.add('hidden');
  ui.editVisitingHours.value = visitingHours;
});

ui.saveSettingsBtn.addEventListener('click', () => {
  visitingHours = ui.editVisitingHours.value;
  localStorage.setItem('ms_visiting_hours', visitingHours);
  updateVisitingHoursDisplay();
  showToast('Settings saved successfully!');
});

function updateRequestsCounter() {
  ui.reqCount.textContent = appointmentRequests.length;
}

// Render Patients
function renderPatientList(filterText = '') {
  ui.patientList.innerHTML = '';
  const filtered = patients.filter(p => p.name.toLowerCase().includes(filterText.toLowerCase()) || p.id.toLowerCase().includes(filterText.toLowerCase()));
  filtered.forEach(p => {
    const li = document.createElement('li');
    li.className = 'patient-cell' + (currentPatientId === p.id ? ' active' : '');
    li.innerHTML = `<div class="patient-name">${p.name}</div><div class="patient-desc">${p.id} • ${p.gender}, ${p.age}</div>`;
    li.addEventListener('click', () => selectPatient(p.id));
    ui.patientList.appendChild(li);
  });
}
ui.searchPatients.addEventListener('input', e => renderPatientList(e.target.value));

function selectPatient(id) {
  currentPatientId = id; renderPatientList(ui.searchPatients.value);
  updateDetailPanel();
}

function updateDetailPanel() {
  if (!currentPatientId) {
    ui.noSelectionState.classList.remove('hidden'); ui.patientInfoState.classList.add('hidden'); return;
  }
  const p = patients.find(p => p.id === currentPatientId);
  if (!p) return;
  ui.noSelectionState.classList.add('hidden'); ui.patientInfoState.classList.remove('hidden');
  ui.detailName.textContent = p.name;
  ui.detailAgeGender.textContent = `${p.age} yrs / ${p.gender}`;
  ui.detailId.textContent = `ID: ${p.id}`;
  ui.detailLastVisit.textContent = p.lastVisit || 'New';
  ui.detailDiagnosis.textContent = p.diagnosis || 'None';
  ui.treatmentEditor.value = p.plan || '';
}

// Manual Add Patient
ui.openAddPatientModal.addEventListener('click', () => openModal('add-patient-modal'));
forms.addPatient.addEventListener('submit', (e) => {
  e.preventDefault();
  const np = {
    id: generateId(),
    name: document.getElementById('man-name').value,
    age: document.getElementById('man-age').value,
    gender: document.getElementById('man-gender').value,
    diagnosis: document.getElementById('man-diagnosis').value,
    lastVisit: new Date().toLocaleDateString(),
    plan: ''
  };
  patients.push(np); savePatients();
  showToast(`Patient ${np.name} added with ID: ${np.id}`);
  closeModal('add-patient-modal'); forms.addPatient.reset();
  renderPatientList();
});

// Render Requests
function renderRequestList() {
  ui.requestList.innerHTML = '';
  if (appointmentRequests.length === 0) {
    ui.requestList.innerHTML = '<div style="padding:1rem;color:gray;text-align:center">No pending requests.</div>';
    return;
  }
  appointmentRequests.forEach((req, idx) => {
    const li = document.createElement('div');
    li.className = 'patient-cell';
    li.style.cursor = 'default';
    if (req.type === 'new') {
      li.innerHTML = `
        <div class="patient-name"><span class="badge bg-danger" style="color:white;font-size:10px;margin-right:4px">NEW</span> ${req.name}</div>
        <div class="patient-desc">${req.gender}, ${req.age} • Issue: ${req.issue}</div>
        <div class="req-actions">
          <button class="btn btn-sm btn-outline" onclick="acceptNewRequest(${idx})">Register & Accept</button>
          <button class="btn btn-sm btn-link text-muted" onclick="rejectRequest(${idx})">Reject</button>
        </div>
      `;
    } else {
      const p = patients.find(p => p.id === req.patientId);
      const name = p ? p.name : 'Unknown';
      li.innerHTML = `
        <div class="patient-name"><span class="badge" style="background:var(--info-color);color:white;font-size:10px;margin-right:4px">FOLLOW UP</span> ${name} (${req.patientId})</div>
        <div class="patient-desc">Issue: ${req.issue}</div>
        <div class="req-actions">
          <button class="btn btn-sm btn-outline" onclick="rejectRequest(${idx}); selectPatient('${req.patientId}'); document.getElementById('tab-patients').click();">View Record & Accept</button>
        </div>
      `;
    }
    ui.requestList.appendChild(li);
  });
}

window.acceptNewRequest = function (idx) {
  const req = appointmentRequests[idx];
  const np = { id: generateId(), name: req.name, age: req.age, gender: req.gender, diagnosis: req.issue, lastVisit: new Date().toLocaleDateString(), plan: '' };
  patients.push(np); savePatients();
  appointmentRequests.splice(idx, 1); saveRequests();
  showToast(`Patient ${np.name} registered successfully!`);
  renderPatientList(); renderRequestList();
}
window.rejectRequest = function (idx) {
  appointmentRequests.splice(idx, 1); saveRequests();
  renderRequestList();
}

// Plans
document.getElementById('save-plan-btn').addEventListener('click', () => {
  if (!currentPatientId) return;
  const i = patients.findIndex(p => p.id === currentPatientId);
  if (i !== -1) { patients[i].plan = ui.treatmentEditor.value; savePatients(); showToast('Saved!'); }
});
document.getElementById('print-plan-btn').addEventListener('click', () => {
  document.getElementById('print-date').textContent = new Date().toLocaleDateString();
  window.print();
});

// Boot
initData();
const savedUser = localStorage.getItem('ms_current_user');
if (savedUser) { currentUser = JSON.parse(savedUser); loadDashboard(); } else switchView('role');
