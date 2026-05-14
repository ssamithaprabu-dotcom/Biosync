// ══ BioSync AI Health - App Logic & Routing ══════════════════════════

let currentPage = 'home';

// 1. Navigation Logic
window.navigate = function(page, params = {}) {
  currentPage = page;
  
  // Handle URL updates without reload
  const url = new URL(window.location);
  url.searchParams.set('page', page);

  // Always reset diagnosis state and strip stale URL params when navigating to diagnosis
  if (page === 'diagnosis') {
    url.searchParams.delete('flow');
    url.searchParams.delete('patientId');
    // Full diagState reset so renderDiagnosisPage always shows the fresh choice screen
    if (typeof diagState !== 'undefined') {
      diagState = {
        flow: null,
        step: 1,
        selectedPatient: null,
        newPatientData: {},
        medicalHistoryData: {},
        visitData: {},
        symptomsCollected: '',
        workerNotes: '',
        uploadedFile: null,
        uploadedFileUrl: null,
        aiResult: null,
        savedRecord: null
      };
    }
  }

  window.history.pushState({}, '', url);

  // Update Active State in Sidebar
  document.querySelectorAll('.nav-item').forEach(link => {
    link.classList.remove('active');
    if (link.id === `nav-${page}`) {
      link.classList.add('active');
    }
  });

  // Render Page Component
  const container = document.getElementById('main-content');
  if (!container) return;

  // Robust render calls with container check
  try {
    switch(page) {
      case 'home':         renderHomePage(container); break;
      case 'diagnosis':    renderDiagnosisPage(container, params); break;
      case 'records':      renderRecordsPage(container); break;
      case 'hospitals':    renderHospitalsPage(container); break;
      case 'appointments': renderAppointmentsPage(container); break;
      case 'reminders':    renderRemindersPage(container); break;
      case 'admin':        renderAdminPage(container); break;
      default:             renderHomePage(container);
    }
  } catch (err) {
    console.error(`BioSync: Failed to render page ${page}`, err);
    container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--gray-400);">
      <i class="ph ph-warning-circle" style="font-size:48px;"></i>
      <p>Unable to load this section. Please try refreshing.</p>
    </div>`;
  }
  
  // Update Topbar Title & Breadcrumb
  const titleMap = {
    'home': 'Dashboard',
    'diagnosis': 'Diagnosis',
    'records': 'Patient Records',
    'hospitals': 'Hospitals',
    'appointments': 'Appointments',
    'reminders': 'Reminders',
    'admin': 'Admin Panel'
  };
  const titleEl = document.getElementById('topbar-title');
  const breadEl = document.getElementById('topbar-breadcrumb');
  const displayTitle = t(titleMap[page] || 'Dashboard');
  
  if (titleEl) titleEl.innerText = displayTitle;
  if (breadEl) breadEl.innerText = `BioSync AI Health › ${displayTitle}`;

  window.scrollTo(0, 0);
  
  // Close sidebar on mobile after navigation
  if (typeof closeSidebar === 'function') closeSidebar();
};

// 2. Initial Setup
window.addEventListener('DOMContentLoaded', () => {
  // Load worker from localStorage
  try {
    const savedWorker = localStorage.getItem('biosync_worker');
    if (savedWorker) {
      const parsed = JSON.parse(savedWorker);
      if (parsed && typeof parsed === 'object') {
        window.CURRENT_WORKER = parsed;
        if (typeof updateTopbarProfile === 'function') updateTopbarProfile();
      }
    }
  } catch(e) {
    console.warn('BioSync: Invalid worker data in localStorage');
  }

  // Render initial page
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page') || 'home';
  navigate(page);

  // Initial Sync
  syncBackendData();
});

// 3. Backend Synchronization
window.syncBackendData = async function() {
  try {
    const workerQuery = window.CURRENT_WORKER?.id ? `?worker_id=${window.CURRENT_WORKER.id}` : '';
    
    const endpoints = [
      { key: 'patients', url: `http://127.0.0.1:8000/api/patients${workerQuery}` },
      { key: 'records',  url: `http://127.0.0.1:8000/api/records${workerQuery}` },
      { key: 'hospitals', url: 'http://127.0.0.1:8000/api/hospitals' },
      { key: 'appointments', url: `http://127.0.0.1:8000/api/appointments${workerQuery}` },
      { key: 'reminders', url: `http://127.0.0.1:8000/api/reminders${workerQuery}` }
    ];

    const results = await Promise.allSettled(
      endpoints.map(e => fetch(e.url).then(res => res.ok ? res.json() : null))
    );

    let dataChanged = false;

    results.forEach((res, idx) => {
      if (res.status === 'fulfilled' && res.value) {
        const key = endpoints[idx].key;
        const val = res.value[key];
        
        if (val && Array.isArray(val)) {
          dataChanged = true;
          if (key === 'patients') {
            window.PATIENTS = val.map(p => ({
              ...p,
              id: p.patient_id || p.id,
              name: p.name || 'Unknown',
              lastVisit: p.last_visit ? new Date(p.last_visit).toLocaleDateString() : '—',
              initials: p.initials || (p.name ? p.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() : '??'),
              avatarColor: p.avatar_color || 'pc-blue'
            }));
            localStorage.setItem('biosync_patients', JSON.stringify(window.PATIENTS));
          } else if (key === 'records') {
            window.RECORDS = val.map(r => ({
              ...r,
              name: r.patient_name || r.name,
              initials: r.initials || (r.patient_name ? r.patient_name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() : 'RP'),
              avatarColor: r.avatar_color || 'pc-blue'
            }));
            localStorage.setItem('biosync_records', JSON.stringify(window.RECORDS));
          } else if (key === 'appointments') {
            window.APPOINTMENTS = val;
            localStorage.setItem('biosync_appointments', JSON.stringify(window.APPOINTMENTS));
          } else if (key === 'reminders') {
            window.REMINDERS = val;
            localStorage.setItem('biosync_reminders', JSON.stringify(window.REMINDERS));
          } else if (key === 'hospitals') {
            window.HOSPITALS = val;
            localStorage.setItem('biosync_hospitals', JSON.stringify(window.HOSPITALS));
          }
        }
      }
    });

    if (dataChanged) {
      // Update visits count
      if (window.PATIENTS.length && window.RECORDS.length) {
        window.PATIENTS = window.PATIENTS.map(p => ({
          ...p,
          visits: window.RECORDS.filter(r => (r.patient_id === p.id || r.id === p.id)).length
        }));
      }
      
      // Re-render current page to show fresh data
      if (['home', 'records', 'appointments', 'hospitals', 'reminders', 'admin'].includes(currentPage)) {
        const container = document.getElementById('main-content');
        if (container) {
          if (currentPage === 'home') renderHomePage(container);
          else if (currentPage === 'records') renderRecordsPage(container);
          else if (currentPage === 'appointments') renderAppointmentsPage(container);
          else if (currentPage === 'hospitals') renderHospitalsPage(container);
          else if (currentPage === 'reminders') renderRemindersPage(container);
          else if (currentPage === 'admin') renderAdminPage(container);
        }
      }
      console.log('BioSync: Backend sync complete');
    }
    return true;
  } catch (e) {
    console.warn('BioSync: Sync failed', e);
    return false;
  }
};

// 4. Global Event Handlers & Utility
window.addEventListener('languageChanged', () => {
  if (currentPage) {
    navigate(currentPage);
  }
  if (typeof updateTopbarProfile === 'function') updateTopbarProfile();
});

window.confirmDelete = async function(id, type) {
  const msg = type === 'patient' ? t('Are you sure you want to delete this patient and all their records?') : t('Are you sure you want to delete this record?');
  if (confirm(msg)) {
    let success = false;
    if (type === 'patient') {
      success = await deletePatientRecord(id, true);
    } else {
      success = await deleteRecord(id, type);
    }
    
    if (success) {
      await syncBackendData();
      navigate(currentPage);
    }
  }
};

window.toggleSidebar = function() {
  document.getElementById('sidebar')?.classList.toggle('open');
  document.getElementById('sidebarOverlay')?.classList.toggle('open');
};

window.closeSidebar = function() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('open');
};

window.updateTopbarProfile = function() {
  const w = window.CURRENT_WORKER || {};
  const nameEl = document.querySelector('.topbar-profile .name');
  const avatarEl = document.getElementById('profile-avatar');
  if (nameEl) nameEl.innerText = w.name || 'Healthcare Worker';
  if (avatarEl) {
    const initials = (w.name || 'HW').split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
    avatarEl.innerText = initials;
  }
};

window.handleSignOut = function() {
  if (confirm(t('Are you sure you want to sign out?'))) {
    localStorage.removeItem('biosync_worker');
    window.location.href = 'index.html';
  }
};

// 5. UI Helpers
window.showToast = function(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'info';
  if (type === 'success') icon = 'check-circle';
  else if (type === 'error') icon = 'warning-circle';
  else if (type === 'warning') icon = 'warning';

  toast.innerHTML = `
    <i class="ph ph-${icon}"></i>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Animate in
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

window.openModal = function(content) {
  let overlay = document.getElementById('modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modal-overlay';
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `<div class="modal">${content}</div>`;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Close on outside click — re-attach each time since innerHTML was replaced
  overlay.onclick = (e) => { if (e.target === overlay) window.closeModal(); };
};

window.closeModal = function() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
};

// Close modal on Esc key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.closeModal();
});
