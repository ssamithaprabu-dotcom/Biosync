// ══ Admin Page ════════════════════════════════════════════════

function renderAdminPage(container) {
  const w = CURRENT_WORKER || {};
  const name = w.name || t('Priya Sharma');
  const role = w.role || t('Healthcare Worker');
  const clinic = w.clinic || t('PHC');
  const district = w.district || t('District');
  const id = w.id || 'HW-000';
  const email = w.email || '';
  const phone = w.phone || '';
  const avatarInitials = name.split(' ').map(n=>n[0]||'').join('').substring(0,2).toUpperCase();

  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <h1>${t('Admin Dashboard')}</h1>
      <p>${t('Your performance profile, patient statistics, and managed records.')}</p>
    </div>

    <!-- Worker Profile Card -->
    <div class="worker-profile-card" style="margin-bottom:24px;">
      <div style="position:relative;z-index:1;">
        <div style="display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap;">
          <div class="worker-avatar-lg">${avatarInitials}</div>
          <div style="flex:1;">
            <div class="worker-name">${name}</div>
            <div class="worker-meta">${t(role)} &nbsp;·&nbsp; ${t(clinic)} &nbsp;·&nbsp; ${t(district)}</div>
            <div class="worker-badges">
              <span class="worker-badge"><i class="ph ph-identification-badge"></i> ${id}</span>
              <span class="worker-badge"><i class="ph ph-envelope"></i> ${email}</span>
              <span class="worker-badge"><i class="ph ph-phone"></i> ${phone}</span>
              <span class="worker-badge"><i class="ph ph-calendar"></i> ${t('Joined')} ${formatDate(w.joinedDate)}</span>
              <span class="worker-badge"><i class="ph ph-clock"></i> ${t('Last active')} ${formatDate(w.lastActive)}</span>
            </div>
          </div>
          <button class="btn btn-outline-white btn-sm" onclick="openProfileEditModal()">
            <i class="ph ph-pencil"></i> ${t('Edit Profile')}
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Summary Cards -->
    <div class="grid-4" style="margin-bottom:28px;">
      <div class="stat-card" style="cursor:default;">
        <div class="stat-icon stat-icon-blue"><i class="ph ph-users"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.length}</div>
          <div class="stat-label">${t('Patients Handled')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('All time')}</div>
        </div>
      </div>
      <div class="stat-card" style="cursor:default;">
        <div class="stat-icon stat-icon-green"><i class="ph ph-stethoscope"></i></div>
        <div>
          <div class="stat-value">${RECORDS.length}</div>
          <div class="stat-label">${t('Diagnoses Done')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('+12 this month')}</div>
        </div>
      </div>
      <div class="stat-card" style="cursor:default;">
        <div class="stat-icon stat-icon-orange"><i class="ph ph-arrow-clockwise"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.filter(p=>p.status==='referred').length || 0}</div>
          <div class="stat-label">${t('Referrals Made')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('+3 this month')}</div>
        </div>
      </div>
      <div class="stat-card" style="cursor:default;">
        <div class="stat-icon stat-icon-red"><i class="ph ph-warning-circle"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.filter(p=>p.risk==='high' || p.risk==='critical').length || 0}</div>
          <div class="stat-label">${t('High-Risk Cases')}</div>
          <div class="stat-trend down"><i class="ph ph-trend-down"></i> ${t('2 pending review')}</div>
        </div>
      </div>
    </div>

    <!-- Insights -->
    <div class="flex justify-between items-center" style="margin-bottom:16px;">
      <h2 style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--gray-900);">${t('Performance Insights')}</h2>
    </div>
    <div class="grid-3" style="margin-bottom:28px;">
      <div class="card">
        <div class="card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <div style="font-weight:600;font-size:14px;">${t('This Month')}</div>
            <span class="badge badge-green">${t('Active')}</span>
          </div>
          ${miniInsight(t('Diagnoses'), 24, 'var(--primary)')}
          ${miniInsight(t('Referrals'), 5, 'var(--accent-dark)')}
          ${miniInsight(t('Follow-ups'), 8, '#f59e0b')}
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div style="font-weight:600;font-size:14px;margin-bottom:12px;">${t('Risk Distribution')}</div>
          ${riskBar(t('High Risk'),   PATIENTS.filter(p=>p.risk==='high').length,   PATIENTS.length, 'var(--risk-high)')}
          ${riskBar(t('Medium Risk'), PATIENTS.filter(p=>p.risk==='medium').length, PATIENTS.length, '#f59e0b')}
          ${riskBar(t('Low Risk'),    PATIENTS.filter(p=>p.risk==='low').length,    PATIENTS.length, 'var(--risk-low)')}
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div style="font-weight:600;font-size:14px;margin-bottom:12px;">${t('Record Status')}</div>
          ${miniInsight(t('Reports Generated'), PATIENTS.filter(p=>p.status==='generated').length, '#3b82f6')}
          ${miniInsight(t('Referred'),          PATIENTS.filter(p=>p.status==='referred').length, '#f59e0b')}
          ${miniInsight(t('Appt. Booked'),      PATIENTS.filter(p=>p.status==='booked').length, '#22c55e')}
          ${miniInsight(t('Follow-up Pending'), PATIENTS.filter(p=>p.status==='followup').length, '#ec4899')}
        </div>
      </div>
    </div>

    <!-- Patient Table -->
    <div class="flex justify-between items-center" style="margin-bottom:14px;">
      <h2 style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--gray-900);">${t('Patients Handled by You')}</h2>
      <div class="flex gap-2">
        <select class="form-select" style="width:auto;font-size:13px;" onchange="adminFilterPatients(this.value)">
          <option value="">${t('All Patients')}</option>
          <option value="high">${t('High Risk')}</option>
          <option value="medium">${t('Medium Risk')}</option>
          <option value="low">${t('Low Risk')}</option>
        </select>
        <select class="form-select" style="width:auto;font-size:13px;" onchange="adminFilterStatus(this.value)">
          <option value="">${t('All Status')}</option>
          <option value="followup">${t('Follow-up')}</option>
          <option value="referred">${t('Referred')}</option>
          <option value="booked">${t('Booked')}</option>
        </select>
      </div>
    </div>
    <div class="card" style="margin-bottom:28px;">
      <div class="records-table-wrap">
        <table class="records-table">
          <thead>
            <tr>
              <th>${t('Patient')}</th>
              <th>${t('Age/Gender')}</th>
              <th>${t('Village')}</th>
              <th>${t('First Seen')}</th>
              <th>${t('Last Diagnosis')}</th>
              <th>${t('Visits')}</th>
              <th>${t('Risk')}</th>
              <th>${t('Status')}</th>
              <th style="text-align:right;">${t('Actions')}</th>
            </tr>
          </thead>
          <tbody id="admin-patient-tbody">
            ${adminPatientRows(PATIENTS)}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Logout -->
    <div style="display:flex;justify-content:center;padding:8px 0 24px;">
      <button class="btn btn-lg" style="background:#fee2e2;color:#991b1b;border:1.5px solid #fca5a5;gap:10px;" onclick="handleSignOut()">
        <i class="ph ph-sign-out"></i> ${t('Logout from BioSync AI Health')}
      </button>
    </div>
  </div>`;
}

function adminPatientRows(patients) {
  return patients.map(p => `
  <tr>
    <td>
      <div class="patient-cell">
        ${getInitialsAvatarHTML(p.initials, p.avatarColor)}
        <div>
          <div style="font-weight:600;font-size:13px;">${p.name}</div>
          <div style="font-size:11px;color:var(--gray-400);">${p.id}</div>
        </div>
      </div>
    </td>
    <td>${p.age}${t('y')} / ${t(p.gender ? p.gender[0] : 'U')}</td>
    <td style="font-size:13px;">${p.village}</td>
    <td style="font-size:12px;color:var(--gray-500);">${formatDate(p.lastVisit)}</td>
    <td style="font-size:12px;color:var(--gray-500);">${formatDate(p.lastVisit)}</td>
    <td style="font-weight:700;color:var(--primary);">${p.visits}</td>
    <td>${getRiskBadgeHTML(p.risk)}</td>
    <td>${getStatusBadgeHTML(p.status)}</td>
    <td style="text-align:right;">
      <button class="btn btn-ghost btn-sm" style="color:var(--risk-high);padding:4px;" onclick="handleDeletePatient('${p.id}')">
        <i class="ph ph-trash"></i>
      </button>
    </td>
  </tr>`).join('');
}

function adminFilterPatients(risk) {
  const filtered = risk ? PATIENTS.filter(p => p.risk === risk) : PATIENTS;
  document.getElementById('admin-patient-tbody').innerHTML = adminPatientRows(filtered);
}

function adminFilterStatus(status) {
  const filtered = status ? PATIENTS.filter(p => p.status === status) : PATIENTS;
  document.getElementById('admin-patient-tbody').innerHTML = adminPatientRows(filtered);
}

function miniInsight(label, val, color) {
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--gray-100);">
    <div style="font-size:13px;color:var(--gray-600);">${label}</div>
    <div style="font-size:16px;font-weight:800;color:${color};">${val}</div>
  </div>`;
}

function riskBar(label, val, total, color) {
  const pct = total > 0 ? Math.round((val / total) * 100) : 0;
  return `
  <div style="margin-bottom:10px;">
    <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
      <span style="color:var(--gray-600);">${label}</span>
      <span style="font-weight:600;color:var(--gray-900);">${val} (${pct}%)</span>
    </div>
    <div class="risk-bar-wrap" style="height:6px;">
      <div class="risk-bar" style="width:${pct}%;background:${color};"></div>
    </div>
  </div>`;
}

function openProfileEditModal() {
  const w = CURRENT_WORKER;
  const html = `
    <div style="padding:24px;width:100%;max-width:500px;">
      <div style="font-size:18px;font-weight:700;margin-bottom:16px;">${t('Edit Profile')}</div>
      <div class="grid-2" style="gap:16px;margin-bottom:24px;">
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Full Name')}</label>
          <input type="text" id="edit-name" class="form-input" value="${w.name || ''}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Worker ID')}</label>
          <input type="text" class="form-input" value="${w.id || ''}" readonly style="background:var(--gray-50);color:var(--gray-500);"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Phone Number')}</label>
          <input type="text" id="edit-phone" class="form-input" value="${w.phone || ''}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Email')}</label>
          <input type="text" id="edit-email" class="form-input" value="${w.email || ''}" readonly style="background:var(--gray-50);color:var(--gray-500);"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Role')}</label>
          <input type="text" id="edit-role" class="form-input" value="${w.role || ''}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Clinic / PHC Name')}</label>
          <input type="text" id="edit-clinic" class="form-input" value="${w.clinic || ''}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('District')}</label>
          <input type="text" id="edit-district" class="form-input" value="${w.district || ''}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('State')}</label>
          <input type="text" id="edit-state" class="form-input" value="${w.state || ''}"/>
        </div>
      </div>
      <div class="flex gap-3" style="justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="closeModal()">${t('Cancel')}</button>
        <button class="btn btn-primary" id="btn-save-profile" onclick="saveProfileEdit()">${t('Save Changes')}</button>
      </div>
    </div>
  `;
  openModal(html);
}

async function saveProfileEdit() {
  const name = document.getElementById('edit-name').value.trim();
  const phone = document.getElementById('edit-phone').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const role = document.getElementById('edit-role').value.trim();
  const clinic = document.getElementById('edit-clinic').value.trim();
  const district = document.getElementById('edit-district').value.trim();
  const state = document.getElementById('edit-state').value.trim();
  
  if (!name) return showToast(t('Name is required'), 'error');
  
  const btn = document.getElementById('btn-save-profile');
  btn.disabled = true;
  btn.textContent = t('Saving...');
  
  try {
    await updateWorkerProfile({ name, phone, email, role, clinic, district, state });
    closeModal();
    showToast(t('Profile updated successfully'), 'success');
    // Refresh admin page
    if (typeof renderAdminPage === 'function') renderAdminPage(document.getElementById('main-content'));
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
    btn.textContent = t('Save Changes');
  }
}

async function handleDeletePatient(pid) {
  openModal(`
    <div class="modal-header">
      <h2 style="color:var(--risk-high);"><i class="ph ph-warning-circle"></i> ${t('Confirm Deletion')}</h2>
      <button class="btn btn-ghost btn-icon" onclick="closeModal()"><i class="ph ph-x"></i></button>
    </div>
    <div class="modal-body">
      <p style="font-size:15px;color:var(--gray-800);">${t('Are you sure you want to delete this patient record?')}</p>
      <p style="font-size:13px;color:var(--gray-500);margin-top:8px;">${t('This action cannot be undone.')}</p>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">${t('Cancel')}</button>
      <button class="btn btn-primary" style="background:var(--risk-high);border-color:var(--risk-high);" onclick="executeAdminPatientDelete('${pid}')">
        <i class="ph ph-trash"></i> ${t('Yes, Delete')}
      </button>
    </div>
  `);
}

window.executeAdminPatientDelete = async function(pid) {
  try {
    await deletePatientRecord(pid, true);
    closeModal();
    showToast(t('Patient deleted successfully'), 'success');
    // Refresh admin page
    if (typeof renderAdminPage === 'function') renderAdminPage(document.getElementById('main-content'));
  } catch (err) {
    showToast(t('Failed to delete patient'), 'error');
  }
};
