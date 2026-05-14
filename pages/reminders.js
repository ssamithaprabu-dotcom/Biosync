// ══ Reminders Page ════════════════════════════════════════════

function renderRemindersPage(container) {
  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <h1>${t('Reminders')}</h1>
      <p>${t('Manage system generated reminders for patient appointments.')}</p>
    </div>

    <!-- Filters -->
    <div class="card" style="margin-bottom:20px;">
      <div class="card-body" style="padding:16px 20px;">
        <div class="flex gap-3" style="flex-wrap:wrap;gap:12px;">
          <div class="search-bar" style="flex:1;min-width:220px;">
            <i class="ph ph-magnifying-glass search-icon"></i>
            <input type="text" id="rem-search" placeholder="${t('Search by ID, Patient or Hospital...')}" oninput="filterReminders()"/>
          </div>
          <select class="form-select" style="width:auto;" id="rem-status-filter" onchange="filterReminders()">
            <option value="All">${t('All Statuses')}</option>
            <option value="Pending">${t('Pending')}</option>
            <option value="Sent">${t('Sent')}</option>
            <option value="Completed">${t('Completed')}</option>
          </select>
          <button class="btn btn-danger" onclick="deleteSelectedReminders()">
            <i class="ph ph-trash"></i> ${t('Delete Selected')}
          </button>
        </div>
      </div>
    </div>

    <!-- Reminders List -->
    <div id="reminders-list" style="display:flex;flex-direction:column;gap:16px;">
      ${renderRemindersList(REMINDERS)}
    </div>
  </div>`;
}

function renderRemindersList(rems) {
  if(rems.length === 0) {
    return `<div style="text-align:center;padding:40px;color:var(--gray-400);">
      <i class="ph ph-bell-slash" style="font-size:48px;display:block;margin-bottom:12px;"></i>
      ${t('No reminders found.')}
    </div>`;
  }
  return rems.map(r => reminderCard(r)).join('');
}

function reminderCard(r) {
  let statusBadge = '';
  if(r.status === 'Pending') statusBadge = `<span class="badge badge-gray">${t('Pending')}</span>`;
  if(r.status === 'Sent') statusBadge = `<span class="badge badge-blue">${t('Sent')}</span>`;
  if(r.status === 'Completed') statusBadge = `<span class="badge badge-green">${t('Completed')}</span>`;

  return `
  <div class="card" style="padding:16px; border-left:4px solid var(--accent);">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
      <div style="display:flex;gap:12px;flex:1;">
        <input type="checkbox" class="row-checkbox" value="${r.id}" style="margin-top:4px;" />
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <div style="font-weight:700;color:var(--primary);"><i class="ph ph-bell"></i> ${r.id}</div>
            ${statusBadge}
          </div>
        <div style="font-size:16px;font-weight:700;margin-bottom:4px;">${r.patientName}</div>
        <div style="font-size:13px;color:var(--gray-600);margin-bottom:8px;">
          <strong>${t('Appt ID')}:</strong> ${r.appointmentId} &nbsp;·&nbsp; <i class="ph ph-stethoscope"></i> ${r.doctorName} &nbsp;·&nbsp; <i class="ph ph-hospital"></i> ${r.hospitalName}
        </div>
        <div style="background:var(--gray-50);padding:10px;border-radius:var(--radius-sm);font-size:13px;color:var(--gray-700);margin-bottom:8px;">
          ${t(r.message)}
        </div>
        <div style="font-size:12px;font-weight:600;color:var(--gray-500);">
          <i class="ph ph-calendar"></i> ${t('Appt:')} ${formatDate(r.date)} &nbsp;·&nbsp; <i class="ph ph-clock"></i> ${r.time}
        </div>
      </div>
      </div>
      
      <div style="display:flex;flex-direction:column;gap:8px;min-width:140px;">
        ${r.status === 'Pending' ? `
          <button class="btn btn-primary btn-sm" onclick="changeRemStatus('${r.id}', 'Sent')">
            <i class="ph ph-paper-plane-tilt"></i> ${t('Mark as Sent')}
          </button>
        ` : ''}
        ${(r.status === 'Pending' || r.status === 'Sent') ? `
          <button class="btn btn-outline btn-sm" onclick="changeRemStatus('${r.id}', 'Completed')">
            <i class="ph ph-check-circle"></i> ${t('Mark Completed')}
          </button>
        ` : ''}
        <button class="btn btn-danger btn-sm" onclick="confirmDelete('${r.id}', 'reminder')">
          <i class="ph ph-trash"></i> ${t('Delete')}
        </button>
      </div>
    </div>
  </div>`;
}

window.filterReminders = function() {
  const q = document.getElementById('rem-search').value.toLowerCase();
  const s = document.getElementById('rem-status-filter').value;
  
  const filtered = REMINDERS.filter(r => {
    const matchSearch = !q || r.id.toLowerCase().includes(q) || r.patientName.toLowerCase().includes(q) || r.hospitalName.toLowerCase().includes(q);
    const matchStatus = s === 'All' || r.status === s;
    return matchSearch && matchStatus;
  });
  
  document.getElementById('reminders-list').innerHTML = renderRemindersList(filtered);
};

window.changeRemStatus = function(id, status) {
  if(confirm(`${t('Mark this reminder as')} ${t(status)}?`)) {
    updateReminderStatus(id, status);
    filterReminders(); // refresh UI
    showToast(`${t('Reminder marked as')} ${t(status)}`, 'success');
  }
};

window.deleteSelectedReminders = function() {
  const checkboxes = document.querySelectorAll('#reminders-list .row-checkbox:checked');
  const ids = Array.from(checkboxes).map(cb => cb.value);
  if (ids.length === 0) {
    showToast(t('Please select at least one reminder to delete'), 'error');
    return;
  }
  confirmDelete(ids.join(','), 'reminder');
};
