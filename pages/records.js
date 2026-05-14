// ══ Records Page ════════════════════════════════════════════════

function renderRecordsPage(container) {
  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div>
          <h1>${t('Diagnosis Records')}</h1>
          <p>${t('Complete history of all patient diagnoses, AI results, and reports managed by you.')}</p>
        </div>
        <button class="btn btn-primary" onclick="navigate('diagnosis')">
          <i class="ph ph-plus-circle"></i> ${t('New Patient Check')}
        </button>
      </div>
    </div>

    <!-- Stats for Records -->
    <div class="grid-4" style="margin-bottom:28px;">
      <div class="stat-card" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="stat-icon stat-icon-blue" style="width:40px;height:40px;font-size:18px;"><i class="ph ph-users"></i></div>
          <div>
            <div style="font-size:12px;color:var(--gray-500);font-weight:600;">${t('Total Patients')}</div>
            <div style="font-size:20px;font-weight:800;">${groupRecordsByPatient(window.RECORDS || []).length}</div>
          </div>
        </div>
      </div>
      <div class="stat-card" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="stat-icon stat-icon-red" style="width:40px;height:40px;font-size:18px;"><i class="ph ph-warning-circle"></i></div>
          <div>
            <div style="font-size:12px;color:var(--gray-500);font-weight:600;">${t('High Risk')}</div>
            <div style="font-size:20px;font-weight:800;">${(window.RECORDS || []).filter(r=>r.risk==='high' || r.risk==='critical').length}</div>
          </div>
        </div>
      </div>
      <div class="stat-card" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="stat-icon stat-icon-orange" style="width:40px;height:40px;font-size:18px;"><i class="ph ph-clock"></i></div>
          <div>
            <div style="font-size:12px;color:var(--gray-500);font-weight:600;">${t('Follow-up Pending')}</div>
            <div style="font-size:20px;font-weight:800;">${(window.RECORDS || []).filter(r=>r.status==='followup').length}</div>
          </div>
        </div>
      </div>
      <div class="stat-card" style="padding:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="stat-icon stat-icon-green" style="width:40px;height:40px;font-size:18px;"><i class="ph ph-check-circle"></i></div>
          <div>
            <div style="font-size:12px;color:var(--gray-500);font-weight:600;">${t('Reports Generated')}</div>
            <div style="font-size:20px;font-weight:800;">${(window.RECORDS || []).filter(r=>r.status==='generated').length}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters & Search -->
    <div class="card" style="margin-bottom:24px;">
      <div class="card-body" style="padding:16px;">
        <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;">
          <div style="flex:1;min-width:250px;position:relative;">
            <i class="ph ph-magnifying-glass" style="position:absolute;left:14px;top:12px;color:var(--gray-400);"></i>
            <input type="text" id="records-search" class="form-input" placeholder="${t('Search by patient name, ID, or symptom...')}" style="padding-left:42px;" oninput="filterRecords()"/>
          </div>
          <select id="filter-risk" class="form-select" style="width:160px;" onchange="filterRecords()">
            <option value="">${t('All Risk Levels')}</option>
            <option value="high">${t('High Risk')}</option>
            <option value="medium">${t('Medium Risk')}</option>
            <option value="low">${t('Low Risk')}</option>
          </select>
          <select id="filter-status" class="form-select" style="width:160px;" onchange="filterRecords()">
            <option value="">${t('All Status')}</option>
            <option value="followup">${t('Follow-up')}</option>
            <option value="referred">${t('Referred')}</option>
            <option value="booked">${t('Appt. Booked')}</option>
            <option value="generated">${t('Report Generated')}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Records Table -->
    <div class="card">
      <div class="records-table-wrap">
        <table class="records-table">
          <thead>
            <tr>
              <th>${t('Patient')}</th>
              <th>${t('Age/Gender')}</th>
              <th>${t('Village')}</th>
              <th>${t('Symptoms')}</th>
              <th>${t('AI Condition')}</th>
              <th>${t('Date')}</th>
              <th>${t('Risk')}</th>
              <th>${t('Status')}</th>
              <th style="text-align:right;">${t('Actions')}</th>
            </tr>
          </thead>
          <tbody id="records-tbody">
            ${renderRecordRows(window.RECORDS || [])}
          </tbody>
        </table>
        <div id="no-records" style="${(window.RECORDS || []).length === 0 ? 'display:block;' : 'display:none;'}padding:60px;text-align:center;color:var(--gray-400);">
          <i class="ph ph-file-search" style="font-size:48px;margin-bottom:16px;opacity:0.3;"></i>
          <p style="font-size:15px;">${t('No records found')}</p>
        </div>
      </div>
    </div>
  </div>`;
}

/* Group raw RECORDS array by patient_id — one entry per patient, showing latest visit */
function groupRecordsByPatient(records) {
  const map = new Map();
  (records || []).forEach(r => {
    const pid = r.patient_id || r.id;
    if (!map.has(pid)) {
      map.set(pid, { latest: r, visits: 1 });
    } else {
      const entry = map.get(pid);
      entry.visits += 1;
      // keep newest as latest
      const latestDate = new Date(entry.latest.created_date || 0);
      const thisDate   = new Date(r.created_date || 0);
      if (thisDate > latestDate) entry.latest = r;
      map.set(pid, entry);
    }
  });
  return Array.from(map.values());
}

function renderRecordRows(records) {
  if (!records || records.length === 0) return '';
  const grouped = groupRecordsByPatient(records);
  return grouped.map(({ latest: r, visits }) => {
    const diag = r.diagnosis || {};
    const risk = r.risk || diag.risk_level || 'low';
    const condition = diag.possible_conditions ? diag.possible_conditions[0] : (r.diagnosis_result || r.condition || '—');
    const pid = r.patient_id || r.id;
    const visitBadge = visits > 1
      ? `<span style="display:inline-block;background:var(--primary-light);color:var(--primary);font-size:10px;font-weight:700;border-radius:20px;padding:1px 7px;margin-left:6px;">${visits} ${t('visits')}</span>`
      : '';

    return `
    <tr>
      <td>
        <div class="patient-cell">
          ${getInitialsAvatarHTML(r.initials || 'RP', r.avatarColor || 'pc-blue')}
          <div>
            <div style="font-weight:600;font-size:13px;">${r.patient_name || r.name || 'Unknown'}${visitBadge}</div>
            <div style="font-size:11px;color:var(--gray-400);">${pid}</div>
          </div>
        </div>
      </td>
      <td>${r.patient_age || r.age || '--'}${t('y')} / ${t(r.patient_gender || r.gender || '—')}</td>
      <td style="font-size:13px;">${r.patient_village || r.village || '—'}</td>
      <td style="font-size:12px;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
        ${r.symptoms || '—'}
      </td>
      <td style="font-weight:600;font-size:13px;color:var(--primary);">${condition}</td>
      <td style="font-size:12px;color:var(--gray-500);">${formatDate(r.created_date || r.created_at || r.lastVisit)}</td>
      <td>${getRiskBadgeHTML(risk)}</td>
      <td>${getStatusBadgeHTML(r.status)}</td>
      <td style="text-align:right;">
        <div style="display:flex;justify-content:flex-end;gap:4px;">
          <button class="btn btn-ghost btn-sm btn-icon" title="${t('View Record')}" onclick="viewPatientHistory('${pid}')">
            <i class="ph ph-eye"></i>
          </button>
          <button class="btn btn-ghost btn-sm btn-icon" title="${t('Delete Record')}" style="color:var(--risk-high);" onclick="confirmDelete('${r.report_id || r.id}', 'record')">
            <i class="ph ph-trash"></i>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function filterRecords() {
  const query = document.getElementById('records-search').value.toLowerCase();
  const risk = document.getElementById('filter-risk').value;
  const status = document.getElementById('filter-status').value;

  // Filter raw records first, then re-group
  const filtered = (window.RECORDS || []).filter(r => {
    const diag = r.diagnosis || {};
    const rRisk = (diag.risk_level || r.risk || '').toLowerCase();
    
    const mQuery = !query || 
                  (r.patient_name || '').toLowerCase().includes(query) || 
                  (r.report_id || '').toLowerCase().includes(query) || 
                  (r.patient_id || '').toLowerCase().includes(query) || 
                  (r.symptoms && r.symptoms.toLowerCase().includes(query)) ||
                  (diag.possible_conditions && diag.possible_conditions.some(c => c.toLowerCase().includes(query)));
    const mRisk = !risk || rRisk.includes(risk.toLowerCase());
    const mStatus = !status || r.status === status;
    return mQuery && mRisk && mStatus;
  });

  const tbody = document.getElementById('records-tbody');
  const empty = document.getElementById('no-records');
  const grouped = groupRecordsByPatient(filtered);
  
  if (grouped.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
  } else {
    tbody.innerHTML = renderRecordRows(filtered);
    empty.style.display = 'none';
  }
}

/* viewPatientHistory — loads ALL visits for a patient and shows them in the modal */
async function viewPatientHistory(patientId) {
  console.log('BioSync: viewPatientHistory for patient', patientId);
  try {
    // Fetch all visits for this patient from new endpoint
    const res = await fetch(`http://127.0.0.1:8000/api/records/patient/${patientId}`);
    if (!res.ok) throw new Error('Failed to fetch patient records');
    const data = await res.json();
    const visits = data.records || [];
    const totalVisits = data.total_visits || visits.length;

    if (visits.length === 0) {
      showToast(t('No records found for this patient'), 'error');
      return;
    }

    const latest = visits[0]; // newest first from backend
    const patientData = (window.PATIENTS || []).find(p => p.id === patientId) || {};
    const pName = latest.patient_name || patientData.name || t('Patient');
    const pAge  = latest.patient_age  || patientData.age  || '--';
    const pGender = latest.patient_gender || patientData.gender || '—';
    const pVillage = latest.patient_village || patientData.village || '—';
    const latestRisk = latest.risk || (latest.diagnosis || {}).risk_level || 'low';
    const latestDiag = latest.diagnosis || {};
    const latestCondition = latestDiag.possible_conditions ? latestDiag.possible_conditions.join(', ') : '—';

    const getVal = (val) => (val && val !== 'null' && val !== 'undefined' && String(val).trim() !== '') 
      ? val 
      : `<span style="color:var(--gray-400);font-style:italic;">${t('Not provided')}</span>`;

    // Build visit history rows
    const visitRows = visits.map(v => {
      const vDiag = v.diagnosis || {};
      const vRisk = v.risk || vDiag.risk_level || 'low';
      const vCond = vDiag.possible_conditions ? vDiag.possible_conditions.join(', ') : '—';
      const vVitals = v.vitals || {};
      return `
      <div style="border:1px solid var(--gray-200);border-radius:12px;padding:16px;margin-bottom:12px;background:var(--white);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:28px;height:28px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:var(--primary);">${v.visit_number || '—'}</div>
            <div>
              <div style="font-weight:700;font-size:14px;">${t('Visit')} #${v.visit_number || '—'}</div>
              <div style="font-size:12px;color:var(--gray-500);">${formatDate(v.created_date)}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${getRiskBadgeHTML(vRisk)}
            <button class="btn btn-ghost btn-sm" onclick="downloadReport('${v.report_id || v.id}')" title="${t('Download Report')}">
              <i class="ph ph-download"></i>
            </button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
          <div><span style="color:var(--gray-500);">${t('Chief Complaint')}:</span> ${v.chief_complaint || '—'}</div>
          <div><span style="color:var(--gray-500);">${t('Severity')}:</span> ${v.severity || '—'}</div>
          <div style="grid-column:1/-1;"><span style="color:var(--gray-500);">${t('AI Condition')}:</span> <strong style="color:var(--primary);">${vCond}</strong></div>
          <div style="grid-column:1/-1;"><span style="color:var(--gray-500);">${t('Symptoms')}:</span> ${v.symptoms || '—'}</div>
          ${vDiag.image_path ? `
          <div style="grid-column:1/-1;margin-top:10px;">
            <div style="color:var(--gray-500);font-size:12px;margin-bottom:4px;font-weight:600;">${t('Medical Image Analysis')}:</div>
            <div style="display:flex;gap:12px;align-items:flex-start;background:var(--gray-50);padding:8px;border-radius:8px;border:1px solid var(--gray-200);">
              <img src="http://127.0.0.1:8000/${vDiag.image_path}" style="width:80px;height:80px;object-fit:cover;border-radius:6px;cursor:pointer;" onclick="window.open(this.src)" />
              <div style="flex:1;font-size:12px;color:var(--gray-700);line-height:1.4;">
                <div style="font-weight:700;color:var(--primary);margin-bottom:2px;">${t('AI Finding')}:</div>
                ${vDiag.image_finding || t('Visual analysis complete.')}
              </div>
            </div>
          </div>` : ''}
          ${vVitals.temperature || vVitals.temp ? `<div><span style="color:var(--gray-500);">Temp:</span> ${vVitals.temperature || vVitals.temp}°F</div>` : ''}
          ${vVitals.blood_pressure || vVitals.bp ? `<div><span style="color:var(--gray-500);">BP:</span> ${vVitals.blood_pressure || vVitals.bp}</div>` : ''}
        </div>
      </div>`;
    }).join('');

    openModal(`
      <div class="modal-header" style="border-bottom:1px solid var(--gray-100);padding-bottom:16px;">
        <div>
          <h2 style="margin:0 0 4px;">${pName}</h2>
          <div style="font-size:13px;color:var(--gray-500);">${patientId} · ${pAge}y · ${t(pGender)} · ${pVillage}</div>
        </div>
        <button class="btn btn-ghost btn-icon" onclick="closeModal()"><i class="ph ph-x"></i></button>
      </div>
      <div class="modal-body" style="padding-top:16px;">
        <!-- Summary bar -->
        <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;">
          <div style="flex:1;min-width:120px;background:var(--primary-light);border-radius:10px;padding:12px;text-align:center;">
            <div style="font-size:22px;font-weight:800;color:var(--primary);">${totalVisits}</div>
            <div style="font-size:12px;color:var(--primary);font-weight:600;">${t('Total Visits')}</div>
          </div>
          <div style="flex:1;min-width:120px;background:var(--gray-50);border-radius:10px;padding:12px;text-align:center;">
            <div style="font-size:13px;font-weight:700;color:var(--gray-800);margin-bottom:4px;">${t('Latest Condition')}</div>
            <div style="font-size:12px;color:var(--primary);">${latestCondition}</div>
          </div>
          <div style="flex:1;min-width:120px;background:var(--gray-50);border-radius:10px;padding:12px;text-align:center;">
            <div style="font-size:13px;font-weight:700;color:var(--gray-800);margin-bottom:4px;">${t('Current Risk')}</div>
            <div>${getRiskBadgeHTML(latestRisk)}</div>
          </div>
        </div>

        <!-- Visit history -->
        <div style="font-weight:700;font-size:15px;color:var(--gray-900);margin-bottom:12px;">
          <i class="ph ph-clock-clockwise" style="color:var(--primary);"></i> ${t('Visit History')}
        </div>
        <div style="max-height:380px;overflow-y:auto;padding-right:4px;">
          ${visitRows}
        </div>
      </div>
      <div class="modal-footer" style="border-top:1px solid var(--gray-100);padding-top:12px;">
        <div style="display:flex;gap:10px;justify-content:flex-end;width:100%;align-items:center;">
          <button class="btn btn-ghost" onclick="closeModal()" style="margin-right:auto;">${t('Close')}</button>
          <button class="btn btn-primary" onclick="downloadReport('${latest.report_id || latest.id}')">
            <i class="ph ph-download"></i> ${t('Latest Report')}
          </button>
          <button class="btn btn-accent" onclick="navigate('hospitals')">
            <i class="ph ph-hospital"></i> ${t('Refer')}
          </button>
        </div>
      </div>
    `);
  } catch (err) {
    console.error('Error viewing patient history:', err);
    showToast(t('Unable to load patient records'), 'error');
  }
}

/* Keep viewFullRecord for direct report-id access (used in diagnosis flow) */
async function viewFullRecord(rid) {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/records/${rid}`);
    if (!res.ok) throw new Error('Failed to fetch record details');
    const data = await res.json();
    const r = data.record;
    if (!r) throw new Error('Record not found');
    // Delegate to patient history view
    await viewPatientHistory(r.patient_id);
  } catch (err) {
    console.error('Error viewing record:', err);
    showToast(t('Unable to load record details'), 'error');
  }
}

function downloadRecordJSON(rid) {
  const r = RECORDS.find(x => x.report_id === rid || x.id === rid);
  if (!r) return;
  
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(r, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `BioSync_Record_${rid}.json`);
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
  showToast('Record exported as JSON', 'success');
}

async function downloadReport(rid) {
  console.log("Generate Report clicked for ID:", rid);
  let r = (window.RECORDS || []).find(x => x.report_id === rid || x.id === rid);
  
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/records/${rid}`);
    if (res.ok) {
      const data = await res.json();
      if (data.record) {
        r = { ...(r || {}), ...data.record };
      }
    }
  } catch (e) {
    console.warn("Could not fetch full record for PDF", e);
  }

  if (!r) {
    showToast('Record not found', 'error');
    return;
  }

  const patientData = (window.PATIENTS || []).find(p => p.id === r.patient_id) || {};
  Object.assign(r, {
    patient_phone: r.patient_phone || patientData.phone,
    patient_district: r.patient_district || patientData.district,
    patient_state: r.patient_state || patientData.state,
    blood_group: r.blood_group || patientData.bloodGroup || patientData.blood_group,
    height: r.height || patientData.height,
    weight: r.weight || patientData.weight,
    medical_history: r.medical_history || patientData.medical_history
  });

  const diag = r.diagnosis || {};
  const vitals = r.vitals || {};
  const worker = window.CURRENT_WORKER || {};
  
  const fileName = `BioSync_Report_${r.patient_id}_${(r.patient_name || 'PATIENT').toUpperCase().replace(/\s+/g, '_')}`;

  const getValText = (val) => (val && val !== 'null' && val !== 'undefined' && String(val).trim() !== '') ? val : 'Not provided';

  try {
    if (window.jspdf) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      let y = 20;

      // Header
      doc.setFillColor(26, 107, 170);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text("BioSync AI Health Report", 20, 20);
      doc.setFontSize(10);
      doc.text(`Report ID: ${r.report_id || 'N/A'}`, 20, 30);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 140, 30);

      y = 50;
      doc.setTextColor(0, 0, 0);

      // Section: Header Details
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("FACILITY & WORKER INFORMATION", 20, y);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 8;
      doc.text(`Healthcare Worker: ${worker.name || 'Not provided'} (${worker.id || 'N/A'})`, 20, y);
      doc.text(`PHC / Hospital: ${worker.clinic || 'Not provided'}`, 120, y);
      y += 12;

      // Section: Patient Information
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("PATIENT INFORMATION", 20, y);
      doc.line(20, y + 2, 190, y + 2);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 10;
      doc.text(`Name: ${r.patient_name}`, 20, y);
      doc.text(`Patient ID: ${r.patient_id}`, 120, y);
      y += 7;
      doc.text(`Age/Gender: ${r.patient_age}y / ${r.patient_gender}`, 20, y);
      doc.text(`Phone: ${getValText(r.patient_phone)}`, 120, y);
      y += 7;
      doc.text(`Village: ${getValText(r.patient_village)}`, 20, y);
      doc.text(`District/State: ${getValText(r.patient_district)} / ${getValText(r.patient_state)}`, 120, y);
      y += 15;

      // Section: Medical History
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("MEDICAL HISTORY", 20, y);
      doc.line(20, y + 2, 190, y + 2);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 10;
      doc.text(`Blood Group: ${getValText(r.blood_group)}`, 20, y);
      doc.text(`Height/Weight: ${r.height || '--'} cm / ${r.weight || '--'} kg`, 120, y);
      y += 7;
      const historyLines = doc.splitTextToSize(`History: ${getValText(r.medical_history)}`, 170);
      doc.text(historyLines, 20, y);
      y += (historyLines.length * 5) + 5;

      // Section: Current Visit & Vitals
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("CURRENT VISIT DETAILS", 20, y);
      doc.line(20, y + 2, 190, y + 2);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 10;
      doc.text(`Chief Complaint: ${getValText(r.chief_complaint)}`, 20, y);
      y += 7;
      doc.text(`Symptoms Started: ${getValText(r.started_date)} (${getValText(r.duration)})`, 20, y);
      doc.text(`Severity: ${getValText(r.severity)}`, 120, y);
      y += 10;
      
      // Vitals Table-like
      doc.setFillColor(245, 245, 245);
      doc.rect(20, y, 170, 15, 'F');
      doc.text(`Temp: ${vitals.temperature || vitals.temp || '--'}°F`, 25, y + 10);
      doc.text(`BP: ${vitals.blood_pressure || vitals.bp || '--'}`, 60, y + 10);
      doc.text(`Pulse: ${vitals.pulse || '--'}`, 100, y + 10);
      doc.text(`SpO2: ${vitals.spo2 || '--'}%`, 140, y + 10);
      y += 25;

      // Section: AI Diagnosis Result
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(26, 107, 170);
      doc.text("AI DIAGNOSIS RESULT", 20, y);
      doc.line(20, y + 2, 190, y + 2);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(11);
      y += 10;
      doc.text(`Possible Condition: ${diag.possible_conditions ? diag.possible_conditions.join(', ') : (r.diagnosis_result || 'Unknown')}`, 20, y);
      y += 7;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Confidence Score: ${diag.confidence_score ? Math.round(diag.confidence_score*100)+'%' : 'N/A'}`, 20, y);
      doc.text(`Risk Level: ${(diag.risk_level || r.risk || 'Low').toUpperCase()}`, 120, y);
      y += 10;
      doc.setTextColor(0, 0, 0);
      const explanationLines = doc.splitTextToSize(`Explanation: ${getValText(diag.explanation)}`, 170);
      doc.text(explanationLines, 20, y);
      y += (explanationLines.length * 5) + 7;

      if (diag.image_finding && diag.image_finding !== 'No image provided.') {
        const imageLines = doc.splitTextToSize(`Image Findings: ${diag.image_finding}`, 170);
        doc.setFont(undefined, 'italic');
        doc.setTextColor(100, 100, 100);
        doc.text(imageLines, 20, y);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 0, 0);
        y += (imageLines.length * 5) + 10;
      } else {
        y += 3;
      }

      // Section: Recommended Action
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("RECOMMENDED ACTION", 20, y);
      doc.line(20, y + 2, 190, y + 2);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 10;
      doc.text(`Tests: ${diag.recommended_tests ? diag.recommended_tests.join(', ') : 'Not provided'}`, 20, y);
      y += 7;
      const careLines = doc.splitTextToSize(`Care Advice: ${getValText(diag.care_advice)}`, 170);
      doc.text(careLines, 20, y);
      y += (careLines.length * 5) + 7;
      doc.text(`Referral: ${getValText(diag.referral_suggestion)}`, 20, y);
      y += 15;

      // Notes
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("HEALTHCARE WORKER NOTES", 20, y);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      y += 8;
      const notesLines = doc.splitTextToSize(getValText(r.notes), 170);
      doc.text(notesLines, 20, y);

      // Disclaimer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      const disclaimer = "Disclaimer: This is an AI-assisted preliminary report, not a final medical diagnosis. Always consult a qualified doctor.";
      doc.text(disclaimer, 20, 285);

      doc.save(`${fileName}.pdf`);
      if (typeof showToast === 'function') {
        showToast(t('Report downloaded successfully'), 'success');
      }
      return;
    }
  } catch (err) {
    console.warn("PDF generation failed", err);
  }

  alert("PDF generation failed. Please check console.");
}

window.viewFullRecord = viewFullRecord;
window.viewPatientHistory = viewPatientHistory;
window.downloadReport = downloadReport;
