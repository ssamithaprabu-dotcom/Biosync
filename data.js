// ══ BioSync AI Health - Data State Management ══════════════════════════

const DEFAULT_WORKER = {
  name: '',
  id: '',
  email: '',
  phone: '',
  role: 'Healthcare Worker',
  clinic: '',
  district: '',
  state: '',
  lastActive: new Date().toISOString().split('T')[0],
  patientsHandled: 0,
  diagnosesCount: 0,
  referrals: 0,
  highRiskCases: 0,
  joinedDate: new Date().toISOString().split('T')[0]
};

let CURRENT_WORKER = { ...DEFAULT_WORKER };

try {
  const stored = localStorage.getItem('biosync_worker');
  if (stored) {
    CURRENT_WORKER = { ...DEFAULT_WORKER, ...JSON.parse(stored) };
  }
} catch (e) {
  console.error('BioSync: Worker load error', e);
}

async function updateWorkerProfile(newData) {
  try {
    const res = await fetch('http://127.0.0.1:8000/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newData)
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update profile');
    }
    
    const data = await res.json();
    CURRENT_WORKER = { ...CURRENT_WORKER, ...data };
    localStorage.setItem('biosync_worker', JSON.stringify(CURRENT_WORKER));
    
    if (typeof updateTopbarProfile === 'function') updateTopbarProfile();
    if (typeof navigate === 'function' && typeof currentPage !== 'undefined') navigate(currentPage);
    
    return true;
  } catch (err) {
    console.error('Profile update error:', err);
    throw err;
  }
}

// Global state arrays (populated via app.js sync)
window.PATIENTS = [];
window.RECORDS = [];
window.HOSPITALS = [];
window.APPOINTMENTS = [];
window.REMINDERS = [];

// Initial sync is handled in app.js DOMContentLoaded

function getNextPatientId() {
  if (PATIENTS.length === 0) return 'PT-0001';
  let maxId = 0;
  PATIENTS.forEach(p => {
    const numMatch = p.id.match(/^PT-(\d+)$/);
    if (numMatch) {
      const num = parseInt(numMatch[1], 10);
      if (num > maxId) maxId = num;
    }
  });
  return 'PT-' + String(maxId + 1).padStart(4, '0');
}

window.getNextAppointmentId = function() {
  const appts = window.APPOINTMENTS || [];
  if (appts.length === 0) return 'APT-0001';
  let maxId = 0;
  appts.forEach(a => {
    const m = (a.id || '').match(/^APT-(\d+)$/);
    if (m) { const n = parseInt(m[1], 10); if (n > maxId) maxId = n; }
  });
  return 'APT-' + String(maxId + 1).padStart(4, '0');
};

window.getNextReminderId = function() {
  const rems = window.REMINDERS || [];
  if (rems.length === 0) return 'REM-0001';
  let maxId = 0;
  rems.forEach(r => {
    const m = (r.id || '').match(/^REM-(\d+)$/);
    if (m) { const n = parseInt(m[1], 10); if (n > maxId) maxId = n; }
  });
  return 'REM-' + String(maxId + 1).padStart(4, '0');
};

window.saveAppointment = async function(appt) {
  // Optimistically add to local state
  window.APPOINTMENTS = window.APPOINTMENTS || [];
  window.APPOINTMENTS.unshift(appt);
  localStorage.setItem('biosync_appointments', JSON.stringify(window.APPOINTMENTS));

  // Persist to backend
  try {
    const payload = {
      patientId: appt.patientId,
      patientName: appt.patientName,
      hospitalId: appt.hospitalId,
      hospitalName: appt.hospitalName,
      doctorName: appt.doctorName,
      specialization: appt.specialization || '',
      date: appt.date,
      time: appt.time,
      reason: appt.reason || '',
      priority: appt.priority || 'Low',
      worker_id: window.CURRENT_WORKER?.id || ''
    };
    const res = await fetch('http://127.0.0.1:8000/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      // Update the local id to match the server-assigned one
      if (data.appointment?.id) {
        const idx = window.APPOINTMENTS.findIndex(a => a.id === appt.id);
        if (idx !== -1) {
          window.APPOINTMENTS[idx].id = data.appointment.id;
          localStorage.setItem('biosync_appointments', JSON.stringify(window.APPOINTMENTS));
        }
      }
    }
  } catch (e) {
    console.warn('BioSync: Could not persist appointment to backend', e);
  }
};

window.saveReminder = function(rem) {
  window.REMINDERS = window.REMINDERS || [];
  window.REMINDERS.unshift(rem);
  localStorage.setItem('biosync_reminders', JSON.stringify(window.REMINDERS));
};

window.saveHospitals = function() {
  localStorage.setItem('biosync_hospitals', JSON.stringify(window.HOSPITALS || []));
};

window.updateAppointmentStatus = function(id, status) {
  const idx = (window.APPOINTMENTS || []).findIndex(a => a.id === id);
  if (idx !== -1) {
    window.APPOINTMENTS[idx].status = status;
    localStorage.setItem('biosync_appointments', JSON.stringify(window.APPOINTMENTS));
  }
};

function savePatient(patientData) {
  const existingIdx = PATIENTS.findIndex(p => p.id === patientData.id);
  if (existingIdx !== -1) {
    PATIENTS[existingIdx] = { ...PATIENTS[existingIdx], ...patientData };
  } else {
    PATIENTS.unshift(patientData);
  }
  localStorage.setItem('biosync_patients', JSON.stringify(PATIENTS));
}

function saveRecord(recordData) {
  const rid = recordData.report_id || recordData.id;
  const existingIdx = RECORDS.findIndex(r => (r.report_id === rid || r.id === rid));
  
  if (existingIdx !== -1) {
    RECORDS[existingIdx] = { ...RECORDS[existingIdx], ...recordData };
  } else {
    RECORDS.unshift(recordData);
  }
  localStorage.setItem('biosync_records', JSON.stringify(RECORDS));
}

window.saveRecord = saveRecord;

window.deletePatientRecord = async function(pid, deleteLinked) {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/patients/${pid}`, {
      method: 'DELETE'
    });
    
    if (!res.ok && res.status !== 404) {
      throw new Error('Failed to delete patient from server');
    }
    
    const pIdx = PATIENTS.findIndex(p => p.id === pid);
    if (pIdx !== -1) {
      PATIENTS.splice(pIdx, 1);
      localStorage.setItem('biosync_patients', JSON.stringify(PATIENTS));
      showToast('Patient deleted successfully', 'success');
    }
    return true;
  } catch (err) {
    console.error('Delete patient error:', err);
    showToast('Failed to delete patient', 'error');
    throw err;
  }
};

window.deleteRecord = async function(id, type) {
  try {
    let url = '';
    if (type === 'appointment') url = `http://127.0.0.1:8000/api/appointments/${id}`;
    else if (type === 'reminder') url = `http://127.0.0.1:8000/api/reminders/${id}`;
    else if (type === 'record') url = `http://127.0.0.1:8000/api/records/${id}`;

    if (url) {
      await fetch(url, { method: 'DELETE' });
    }

    if (type === 'appointment') {
      const aIdx = APPOINTMENTS.findIndex(a => a.id === id);
      if (aIdx !== -1) {
        APPOINTMENTS.splice(aIdx, 1);
        localStorage.setItem('biosync_appointments', JSON.stringify(APPOINTMENTS));
      }
    } else if (type === 'reminder') {
      const rIdx = REMINDERS.findIndex(r => r.id === id);
      if (rIdx !== -1) {
        REMINDERS.splice(rIdx, 1);
        localStorage.setItem('biosync_reminders', JSON.stringify(REMINDERS));
      }
    } else if (type === 'record') {
      const rIdx = RECORDS.findIndex(r => r.id === id || r.report_id === id);
      if (rIdx !== -1) {
        RECORDS.splice(rIdx, 1);
        localStorage.setItem('biosync_records', JSON.stringify(RECORDS));
      }
    }
    
    showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully`, 'success');
    return true;
  } catch (err) {
    console.error('Delete error:', err);
    showToast(`Failed to delete ${type}`, 'error');
    return false;
  }
};

// Formatting helpers
window.formatDate = function(dateStr) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString();
  } catch (e) {
    return dateStr;
  }
}

window.getRiskBadgeHTML = function(risk) {
  const r = (risk || '').toLowerCase();
  let cls = 'badge-low';
  let label = 'Low Risk';
  if (r.includes('high') || r.includes('critical')) { cls = 'badge-high'; label = 'High Risk'; }
  else if (r.includes('medium') || r.includes('moderate')) { cls = 'badge-medium'; label = 'Medium Risk'; }
  return `<span class="badge ${cls}">${label}</span>`;
}

window.getStatusBadgeHTML = function(status) {
  const s = (status || '').toLowerCase();
  let cls = 'badge-low';
  let label = status || 'Follow-up';
  if (s === 'referred') cls = 'badge-high';
  else if (s === 'booked') cls = 'badge-medium';
  else if (s === 'generated') { cls = 'badge-low'; label = 'Report Generated'; }
  return `<span class="badge ${cls}">${label}</span>`;
}

window.getInitialsAvatarHTML = function(text, colorClass, size = 34) {
  return `<div class="patient-cell-avatar ${colorClass}" style="width:${size}px;height:${size}px;font-size:${Math.floor(size*.38)}px;">${text}</div>`;
}
