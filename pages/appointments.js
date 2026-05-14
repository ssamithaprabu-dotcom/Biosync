// ══ Appointments Page ════════════════════════════════════════════

function renderAppointmentsPage(container) {
  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <h1>${t('Appointments')}</h1>
      <p>${t('Manage all booked appointments across verified hospitals.')}</p>
    </div>

    <!-- Filters -->
    <div class="card" style="margin-bottom:20px;">
      <div class="card-body" style="padding:16px 20px;">
        <div class="flex gap-3" style="flex-wrap:wrap;gap:12px;">
          <div class="search-bar" style="flex:1;min-width:220px;">
            <i class="ph ph-magnifying-glass search-icon"></i>
            <input type="text" id="appt-search" placeholder="${t('Search by ID, Patient, Doctor or Hospital...')}" oninput="filterAppointments()"/>
          </div>
          <select class="form-select" style="width:auto;" id="appt-status-filter" onchange="filterAppointments()">
            <option value="All">${t('All Statuses')}</option>
            <option value="Booked">${t('Booked')}</option>
            <option value="Completed">${t('Completed')}</option>
            <option value="Cancelled">${t('Cancelled')}</option>
          </select>
          <button class="btn btn-danger" onclick="deleteSelectedAppointments()">
            <i class="ph ph-trash"></i> ${t('Delete Selected')}
          </button>
        </div>
      </div>
    </div>

    <!-- Appointments List -->
    <div id="appointments-list" style="display:flex;flex-direction:column;gap:16px;">
      ${renderAppointmentsList(APPOINTMENTS)}
    </div>
  </div>`;
}

function renderAppointmentsList(appts) {
  if (appts.length === 0) {
    return `<div style="text-align:center;padding:40px;color:var(--gray-400);">
      <i class="ph ph-calendar-blank" style="font-size:48px;display:block;margin-bottom:12px;"></i>
      ${t('No appointments found.')}
    </div>`;
  }
  return appts.map(a => appointmentCard(a)).join('');
}

function appointmentCard(a) {
  const isHigh = a.priority === 'High';
  const highBorder = isHigh ? 'border-left:4px solid var(--risk-high);' : '';
  const highBadge = isHigh ? `<span class="badge badge-high"><i class="ph ph-warning-circle"></i> ${t('High Priority')}</span>` : '';

  let statusBadge = '';
  if (a.status === 'Booked') statusBadge = `<span class="badge badge-blue">${t('Booked')}</span>`;
  if (a.status === 'Completed') statusBadge = `<span class="badge badge-green">${t('Completed')}</span>`;
  if (a.status === 'Cancelled') statusBadge = `<span class="badge badge-gray">${t('Cancelled')}</span>`;

  return `
  <div class="card" style="padding:16px; ${highBorder}">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
      <div style="display:flex;gap:12px;">
        <input type="checkbox" class="row-checkbox" value="${a.id}" style="margin-top:4px;" />
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <div style="font-weight:700;color:var(--primary);">${a.id}</div>
            ${statusBadge}
            ${highBadge}
          </div>
        <div style="font-size:16px;font-weight:700;margin-bottom:4px;">${a.patientName} <span style="font-size:13px;color:var(--gray-500);font-weight:500;">(${a.age}${t('y')}, ${t(a.gender)})</span></div>
        <div style="font-size:13px;color:var(--gray-600);margin-bottom:8px;">
          <i class="ph ph-stethoscope" style="color:var(--gray-400);"></i> ${a.doctorName} <span style="color:var(--gray-400);">(${t(a.specialization)})</span><br>
          <i class="ph ph-hospital" style="color:var(--gray-400);"></i> ${a.hospitalName}
        </div>
        <div style="font-size:13px;font-weight:600;color:var(--gray-800);">
          <i class="ph ph-calendar" style="color:var(--primary);"></i> ${formatDate(a.date)} &nbsp;·&nbsp; <i class="ph ph-clock" style="color:var(--primary);"></i> ${a.time}
        </div>
        <div style="margin-top:8px;font-size:12px;color:var(--gray-500);">
          <strong>${t('Reason')}:</strong> ${t(a.reason) || t('N/A')}
        </div>
        </div>
      </div>
      
      <div style="display:flex;flex-direction:column;gap:8px;min-width:140px;">
        ${a.status === 'Booked' ? `
          <button class="btn btn-primary btn-sm" onclick="changeApptStatus('${a.id}', 'Completed')">
            <i class="ph ph-check-circle"></i> ${t('Mark Completed')}
          </button>
          <button class="btn btn-outline btn-sm" style="color:var(--risk-high);border-color:var(--risk-high);" onclick="changeApptStatus('${a.id}', 'Cancelled')">
            <i class="ph ph-x-circle"></i> ${t('Cancel')}
          </button>
        ` : ''}
        <button class="btn btn-danger btn-sm" onclick="confirmDelete('${a.id}', 'appointment')">
          <i class="ph ph-trash"></i> ${t('Delete')}
        </button>
      </div>
    </div>
  </div>`;
}

window.filterAppointments = function () {
  const q = document.getElementById('appt-search').value.toLowerCase();
  const s = document.getElementById('appt-status-filter').value;

  const filtered = APPOINTMENTS.filter(a => {
    const matchSearch = !q || a.id.toLowerCase().includes(q) || a.patientName.toLowerCase().includes(q) || a.doctorName.toLowerCase().includes(q) || a.hospitalName.toLowerCase().includes(q);
    const matchStatus = s === 'All' || a.status === s;
    return matchSearch && matchStatus;
  });

  document.getElementById('appointments-list').innerHTML = renderAppointmentsList(filtered);
};

window.changeApptStatus = function (id, status) {
  if (confirm(`${t('Are you sure you want to mark this appointment as')} ${t(status)}?`)) {
    updateAppointmentStatus(id, status);
    filterAppointments(); // refresh UI
    showToast(`${t('Appointment marked as')} ${t(status)}`, 'success');
  }
};

window.deleteSelectedAppointments = function () {
  const checkboxes = document.querySelectorAll('#appointments-list .row-checkbox:checked');
  const ids = Array.from(checkboxes).map(cb => cb.value);
  if (ids.length === 0) {
    showToast(t('Please select at least one appointment to delete'), 'error');
    return;
  }
  confirmDelete(ids.join(','), 'appointment');
};
