// ══ Hospitals Page ════════════════════════════════════════════

function renderHospitalsPage(container) {
  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <h1>${t('Nearby Hospitals')}</h1>
      <p>${t('Find verified hospitals and doctors. Book appointments and refer patients directly.')}</p>
    </div>

    <!-- Best Match Banner -->
    ${(window.RECORDS && window.RECORDS.length > 0) ? `
    <div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid var(--accent);border-radius:var(--radius-lg);padding:18px 22px;margin-bottom:24px;display:flex;align-items:center;gap:14px;">
      <div style="width:44px;height:44px;background:linear-gradient(135deg,var(--accent),var(--primary));border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:22px;color:white;flex-shrink:0;">
        <i class="ph ph-star"></i>
      </div>
      <div style="flex:1;">
        <div style="font-weight:700;font-size:15px;color:var(--gray-900);">${t('Recommended Referral')}</div>
        <div style="font-size:13px;color:var(--gray-600);">${t('Based on latest diagnosis')} "${window.RECORDS[0].diagnosis?.possible_conditions?.[0] || window.RECORDS[0].ai_condition || 'Result'}" — ${window.HOSPITALS[0]?.name || 'District Hospital'} ${t('is recommended.')}</div>
      </div>
      <button class="btn btn-accent btn-sm" onclick="openBooking('${window.HOSPITALS[0]?.id || 'H-001'}')">
        <i class="ph ph-calendar-check"></i> ${t('Book Now')}
      </button>
    </div>` : ''}

    <!-- Search & Filters -->
    <div class="card" style="margin-bottom:20px;">
      <div class="card-body" style="padding:16px 20px;">
        <div class="flex gap-3" style="flex-wrap:wrap;gap:12px;margin-bottom:12px;">
          <div class="search-bar" style="flex:1;min-width:220px;">
            <i class="ph ph-magnifying-glass search-icon"></i>
            <input type="text" placeholder="${t('Search by hospital name, area, village or pincode...')}" oninput="filterHospitals(this.value)"/>
          </div>
          <select class="form-select" style="width:auto;" onchange="filterHospitals('')">
            <option>${t('All Types')}</option>
            <option>${t('Government')}</option>
            <option>${t('Private')}</option>
          </select>
        </div>
        <div class="filters-bar">
          <div class="filter-chip active" onclick="chipHosp(this,'all')">${t('All Hospitals')}</div>
          <div class="filter-chip" onclick="chipHosp(this,'emergency')"><i class="ph ph-siren"></i> ${t('Emergency')}</div>
          <div class="filter-chip" onclick="chipHosp(this,'govt')"><i class="ph ph-buildings"></i> ${t('Government')}</div>
          <div class="filter-chip" onclick="chipHosp(this,'private')"><i class="ph ph-hospital"></i> ${t('Private')}</div>
          <div class="filter-chip" onclick="chipHosp(this,'nearby')"><i class="ph ph-map-pin"></i> ${t('Nearest First')}</div>
        </div>
      </div>
    </div>

    <!-- Hospital Cards -->
    <div id="hospital-list" style="display:flex;flex-direction:column;gap:16px;">
      ${(window.HOSPITALS || []).length > 0 
        ? window.HOSPITALS.map(h => hospitalCard(h)).join('') 
        : `<div style="text-align:center;padding:40px;color:var(--gray-400);">${t('No hospitals found in your area.')}</div>`}
    </div>
  </div>`;
}

function hospitalCard(h) {
  return `
  <div class="hospital-card" id="hosp-${h.id}">
    <div class="hospital-card-header">
      <div class="hospital-icon"><i class="ph ph-hospital"></i></div>
      <div style="flex:1;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <div class="hospital-name">${h.name}</div>
          ${h.type === 'Government' ? `<span class="badge badge-blue">${t('Govt.')}</span>` : `<span class="badge badge-gray">${t('Private')}</span>`}
          <span class="hospital-verified"><i class="ph ph-check-circle"></i> ${t('Verified')}</span>
          ${h.emergency ? `<span class="badge badge-high"><i class="ph ph-siren"></i> ${t('Emergency')}</span>` : ''}
        </div>
        <div class="hospital-meta">
          <i class="ph ph-map-pin"></i> ${h.location} &nbsp;·&nbsp;
          <i class="ph ph-navigation-arrow"></i> ${h.distance} &nbsp;·&nbsp;
          <i class="ph ph-clock"></i> ~${h.travelTime} ${t('away')} &nbsp;·&nbsp;
          <i class="ph ph-star-fill" style="color:#f59e0b;"></i> ${h.rating}
        </div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div style="font-size:22px;font-weight:800;color:var(--accent);">${h.availableSlots}</div>
        <div style="font-size:11px;color:var(--gray-400);">${t('Available Slots')}</div>
      </div>
    </div>

    <!-- Specialties -->
    <div class="hospital-tags" style="margin-bottom:14px;">
      ${(h.specialties || []).map(s => `<span class="hospital-tag"><i class="ph ph-stethoscope" style="font-size:11px;"></i> ${t(s)}</span>`).join('')}
    </div>

    <!-- Doctor row -->
    <div style="background:var(--gray-50);border-radius:var(--radius-md);padding:12px 14px;margin-bottom:14px;">
      <div style="font-size:12px;font-weight:700;color:var(--gray-500);text-transform:uppercase;margin-bottom:10px;">
        <i class="ph ph-users"></i> ${t('Verified Doctors')} (${h.verifiedDoctors || 0} ${t('total')})
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${(h.doctors || []).map(d => `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:32px;height:32px;background:linear-gradient(135deg,var(--primary),var(--accent));border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;flex-shrink:0;">${(d.name || 'D').split(' ').slice(1).map(n=>n[0]).join('') || 'D'}</div>
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:600;">${d.name || 'Doctor'}</div>
            <div style="font-size:11px;color:var(--gray-400);">${t(d.specialty || 'General Physician')}</div>
          </div>
          <div style="text-align:right;">
            ${d.available
              ? `<span class="badge badge-green" style="font-size:10px;"><i class="ph ph-circle" style="font-size:8px;"></i> ${t('Available Today')}</span>`
              : `<span class="badge badge-gray" style="font-size:10px;">${t('Next:')} ${d.nextSlot || 'Tomorrow'}</span>`}
          </div>
          <button class="btn btn-primary btn-sm" onclick="openBooking('${h.id}','${d.name}')">${t('Book')}</button>
        </div>`).join('')}
      </div>
    </div>

    <!-- Actions -->
    <div class="hospital-actions">
      <a href="tel:${h.phone}" class="btn btn-accent btn-sm">
        <i class="ph ph-phone"></i> ${h.phone}
      </a>
      <button class="btn btn-primary btn-sm" onclick="openBooking('${h.id}')">
        <i class="ph ph-calendar-check"></i> ${t('Book Appointment')}
      </button>
      <button class="btn btn-outline btn-sm" onclick="referPatient('${h.id}')">
        <i class="ph ph-arrow-clockwise"></i> ${t('Refer Patient')}
      </button>
      <button class="btn btn-ghost btn-sm" onclick="showToast(t('Report shared with hospital'),'success')">
        <i class="ph ph-share-network"></i> ${t('Share Report')}
      </button>
    </div>
  </div>`;
}

function filterHospitals(query) {
  const q = query.toLowerCase();
  const filtered = HOSPITALS.filter(h =>
    !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
  );
  document.getElementById('hospital-list').innerHTML =
    filtered.length ? filtered.map(h => hospitalCard(h)).join('') :
    `<div style="text-align:center;padding:40px;color:var(--gray-400);">
      <i class="ph ph-hospital" style="font-size:48px;display:block;margin-bottom:12px;"></i>
      ${t('No hospitals found matching')} "${query}"
    </div>`;
}

function chipHosp(el, val) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  let filtered = HOSPITALS;
  if (val === 'emergency') filtered = HOSPITALS.filter(h => h.emergency);
  if (val === 'govt')      filtered = HOSPITALS.filter(h => h.type === 'Government');
  if (val === 'private')   filtered = HOSPITALS.filter(h => h.type === 'Private');
  if (val === 'nearby')    filtered = [...HOSPITALS].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
  document.getElementById('hospital-list').innerHTML = filtered.map(h => hospitalCard(h)).join('');
}

function referPatient(hid) {
  const h = HOSPITALS.find(x => x.id === hid);
  openModal(`
    <div class="modal-header">
      <h2><i class="ph ph-arrow-clockwise" style="color:var(--primary);"></i> ${t('Refer Patient')}</h2>
      <button class="btn btn-ghost btn-icon" onclick="closeModal()"><i class="ph ph-x"></i></button>
    </div>
    <div class="modal-body">
      <div class="card" style="background:var(--gray-50);border:1px solid var(--gray-200);margin-bottom:16px;">
        <div class="card-body" style="padding:14px;">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${h.name}</div>
          <div style="font-size:13px;color:var(--gray-500);">${h.location} · ${h.distance}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="form-group">
          <label class="form-label">${t('Select Patient')}</label>
          <select class="form-select">
            ${PATIENTS.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Reason for Referral')}</label>
          <textarea class="form-textarea" placeholder="${t('Describe the reason for referral...')}">${t('Possible Dengue Fever — requires specialist consultation and platelet monitoring.')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Upload Patient Report')}</label>
          <div style="border:2px dashed var(--gray-200);border-radius:var(--radius-md);padding:16px;text-align:center;cursor:pointer;" onclick="showToast(t('Upload not available in demo'),'info')">
            <i class="ph ph-upload-simple" style="font-size:24px;color:var(--gray-400);display:block;margin-bottom:6px;"></i>
            <div style="font-size:13px;color:var(--gray-500);">${t('Attach diagnosis report')}</div>
          </div>
        </div>
        <label class="checkbox-label">
          <input type="checkbox" checked/> ${t('Mark as Emergency Referral')}
        </label>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">${t('Cancel')}</button>
      <button class="btn btn-primary" onclick="showToast(t('Patient referred successfully!'),'success');closeModal();">
        <i class="ph ph-paper-plane-tilt"></i> ${t('Send Referral')}
      </button>
    </div>
  `);
}

function openBooking(hid, doctorName) {
  const h = HOSPITALS.find(x => x.id === hid);
  if(h.availableSlots <= 0) {
    showToast(t('No available slots for this hospital'), 'error');
    return;
  }

  const today = new Date();
  const d1 = today.toISOString().split('T')[0];
  const slots = ['09:00 AM','09:30 AM','10:00 AM','11:30 AM','12:00 PM','02:00 PM','03:30 PM','04:00 PM','05:00 PM'];

  window.updatePatientInfo = function(selectEl) {
    const pId = selectEl.value;
    const p = PATIENTS.find(x => x.id === pId);
    if(p) {
      document.getElementById('appt-age').value = p.age || '';
      document.getElementById('appt-gender').value = p.gender || '';
      document.getElementById('appt-phone').value = p.phone || '';
    }
  };

  window.submitBooking = async function(hid) {
    const pId = document.getElementById('appt-patient').value;
    const p = PATIENTS.find(x => x.id === pId);
    if(!p) { showToast(t('Please select a patient'), 'error'); return; }

    const age = document.getElementById('appt-age').value;
    const gender = document.getElementById('appt-gender').value;
    const phone = document.getElementById('appt-phone').value;
    const docSelection = document.getElementById('appt-doctor').value;
    const date = document.getElementById('appt-date').value;
    const time = document.getElementById('appt-time').value;
    const reason = document.getElementById('appt-reason').value;
    const priority = document.getElementById('appt-priority').value;

    if(!date || !time) { showToast(t('Date and time are required'), 'error'); return; }

    const [docName, docSpec] = docSelection.split(' — ');

    const apptId = getNextAppointmentId();
    const newAppt = {
      id: apptId,
      patientId: p.id,
      patientName: p.name,
      age: age,
      gender: gender,
      phone: phone,
      hospitalId: hid,
      hospitalName: h.name,
      doctorName: docName,
      specialization: docSpec || '',
      date: date,
      time: time,
      reason: reason,
      priority: priority,
      status: 'Booked'
    };
    await saveAppointment(newAppt);

    const remId = getNextReminderId();
    const newRem = {
      id: remId,
      appointmentId: apptId,
      patientId: p.id,
      patientName: p.name,
      doctorName: docName,
      hospitalName: h.name,
      date: date,
      time: time,
      message: `${t('You have an appointment with')} ${docName} ${t('at')} ${h.name} ${t('on')} ${formatDate(date)} ${t('at')} ${time}.`,
      status: 'Pending'
    };
    saveReminder(newRem);

    h.availableSlots -= 1;
    saveHospitals();
    filterHospitals('');

    showApptSuccess(h.name, newAppt);
  };

  openModal(`
    <div class="modal-header">
      <h2><i class="ph ph-calendar-check" style="color:var(--primary);"></i> ${t('Book Appointment')}</h2>
      <button class="btn btn-ghost btn-icon" onclick="closeModal()"><i class="ph ph-x"></i></button>
    </div>
    <div class="modal-body" style="max-height:70vh; overflow-y:auto;">
      <div style="background:var(--primary-light);border:1px solid var(--blue-200);border-radius:var(--radius-md);padding:12px 14px;margin-bottom:16px;font-size:13px;font-weight:600;color:var(--primary);">
        <i class="ph ph-hospital"></i> ${h.name}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Patient')}</label>
          <select class="form-select" id="appt-patient" onchange="updatePatientInfo(this)">
            <option value="">${t('Select Patient')}</option>
            ${PATIENTS.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('')}
          </select>
        </div>
        
        <div class="form-group">
          <label class="form-label">${t('Age')}</label>
          <input type="number" class="form-input" id="appt-age" placeholder="${t('Age')}" />
        </div>
        <div class="form-group">
          <label class="form-label">${t('Gender')}</label>
          <select class="form-select" id="appt-gender">
            <option value="Male">${t('Male')}</option>
            <option value="Female">${t('Female')}</option>
            <option value="Other">${t('Other')}</option>
          </select>
        </div>
        
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Phone Number')}</label>
          <input type="tel" class="form-input" id="appt-phone" placeholder="${t('Phone Number')}" />
        </div>

        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Select Doctor')}</label>
          <select class="form-select" id="appt-doctor">
            ${h.doctors.map(d => `<option ${doctorName===d.name?'selected':''}>${d.name} — ${t(d.specialty)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Date')}</label>
          <input type="date" class="form-input" id="appt-date" value="${d1}" min="${d1}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Time Slot')}</label>
          <select class="form-select" id="appt-time">
            ${slots.map(s => `<option>${s}</option>`).join('')}
          </select>
        </div>
        
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Priority Level')}</label>
          <select class="form-select" id="appt-priority">
            <option value="Low">${t('Low')}</option>
            <option value="Medium">${t('Medium')}</option>
            <option value="High">${t('High')}</option>
          </select>
        </div>

        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Reason / Symptoms')}</label>
          <textarea class="form-textarea" id="appt-reason" placeholder="${t('Brief reason for visit...')}"></textarea>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">${t('Cancel')}</button>
      <button class="btn btn-primary" onclick="submitBooking('${h.id}')">
        <i class="ph ph-calendar-check"></i> ${t('Confirm Booking')}
      </button>
    </div>
  `);
  
  if(PATIENTS.length > 0) {
    const pSel = document.getElementById('appt-patient');
    if (pSel) {
      pSel.value = PATIENTS[0].id;
      window.updatePatientInfo(pSel);
    }
  }
}

function showApptSuccess(hospitalName, appt) {
  closeModal();
  showToast(`${t('Appointment booked successfully. Reminder created.')}`, 'success', 5000);
  openModal(`
    <div class="modal-body">
      <div class="appt-success">
        <div class="appt-success-icon"><i class="ph ph-check-circle"></i></div>
        <h2 style="font-size:22px;font-weight:800;margin-bottom:8px;color:var(--gray-900);">${t('Appointment Confirmed!')}</h2>
        <p style="font-size:14px;color:var(--gray-500);margin-bottom:20px;">
          ${t('The appointment has been successfully booked at')}<br><strong>${hospitalName}</strong>
        </p>
        <div style="background:var(--gray-50);border-radius:var(--radius-md);padding:16px;text-align:left;margin-bottom:20px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div><div style="font-size:11px;color:var(--gray-400);font-weight:700;">${t('PATIENT')}</div><div style="font-size:14px;font-weight:600;">${appt.patientName}</div></div>
            <div><div style="font-size:11px;color:var(--gray-400);font-weight:700;">${t('STATUS')}</div><div><span class="badge badge-green">${t('Confirmed')}</span></div></div>
            <div><div style="font-size:11px;color:var(--gray-400);font-weight:700;">${t('DATE')}</div><div style="font-size:14px;font-weight:600;">${formatDate(appt.date)}</div></div>
            <div><div style="font-size:11px;color:var(--gray-400);font-weight:700;">${t('TIME')}</div><div style="font-size:14px;font-weight:600;">${appt.time}</div></div>
          </div>
        </div>
        <button class="btn btn-primary" onclick="closeModal()">${t('Done')}</button>
      </div>
    </div>
  `);
}
