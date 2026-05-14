// ══ Diagnosis Page ════════════════════════════════════════════

let diagState = {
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

function renderDiagnosisPage(container) {
  // Always perform a full state reset first — prevents stale data leakage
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

  // Only resume from URL params if BOTH flow and patientId are present
  // (navigate() strips these on sidebar clicks, so this only fires on direct URL/popstate)
  const params = new URLSearchParams(window.location.search);
  const flow = params.get('flow');
  const patientId = params.get('patientId');

  if (flow === 'existing' && patientId) {
    const p = (window.PATIENTS || []).find(x => x.id === patientId);
    if (p) {
      diagState.flow = 'existing';
      diagState.selectedPatient = p;
      renderExistingPatientStep();
      return;
    }
  }

  renderDiagFlowSelect(container);
}

/* ── Flow Selection ───────────────────────────────────────── */
function renderDiagFlowSelect(container) {
  container.innerHTML = `
  <div class="page-inner">
    <div class="page-header">
      <h1>${t('Start Diagnosis')}</h1>
      <p>${t('Choose whether this is a new patient or an existing one to begin the diagnosis workflow.')}</p>
    </div>

    <div class="grid-2" style="max-width:680px;margin:0 auto 32px;">
      <div class="flow-card new-patient" onclick="startNewPatientFlow()">
        <div class="flow-icon blue"><i class="ph ph-user-plus"></i></div>
        <h3>${t('New Patient')}</h3>
        <p>${t('Register a new patient and perform their first diagnosis. Collect basic details and run AI analysis.')}</p>
        <div style="margin-top:20px;">
          <span class="badge badge-blue">${t('3-Step Registration')}</span>
        </div>
      </div>
      <div class="flow-card exist-patient" onclick="startExistingPatientFlow()">
        <div class="flow-icon green"><i class="ph ph-user-check"></i></div>
        <h3>${t('Existing Patient')}</h3>
        <p>${t('Search for an existing patient by name, mobile number or patient ID to continue their care.')}</p>
        <div style="margin-top:20px;">
          <span class="badge badge-green">${t('Quick Search')}</span>
        </div>
      </div>
    </div>

    <div class="trust-banner" style="max-width:680px;margin:0 auto;">
      <i class="ph ph-info trust-icon"></i>
      <span>${t('BioSync AI provides preliminary support only. Results are not a final medical diagnosis. Always use clinical judgment.')}</span>
    </div>
  </div>`;
}

/* ══════════════════════════════════════════════════════════════
   FLOW A: NEW PATIENT
Base Step Builder
══════════════════════════════════════════════════════════════ */
function startNewPatientFlow() {
  // Deep reset of diagState for new diagnosis
  diagState = {
    flow: 'new',
    step: 1,
    newPatientId: getNextPatientId(),
    newPatientData: {},
    medicalHistoryData: {},
    visitData: {},
    symptomsCollected: '',
    workerNotes: '',
    uploadedFile: null,
    uploadedFileUrl: null,
    aiResult: null,
    savedReport: null,
    savedRecord: null
  };
  renderNewPatientStep();
}

function renderNewPatientStep() {
  const container = document.getElementById('main-content');
  container.innerHTML = '';

  const steppers = [
    { label: t('Basic Info'), num: 1 },
    { label: t('Medical History'), num: 2 },
    { label: t('Visit Details'), num: 3 },
    { label: t('Symptoms & Image'), num: 4 },
    { label: t('AI Result'), num: 5 }
  ];

  const stepperHTML = buildStepper(steppers, diagState.step);

  let formHTML = '';
  if      (diagState.step === 1) formHTML = newPatientStep1();
  else if (diagState.step === 2) formHTML = newPatientStep2();
  else if (diagState.step === 3) formHTML = newPatientStep3();
  else if (diagState.step === 4) formHTML = newPatientStep4();
  else if (diagState.step === 5) formHTML = newPatientStep5();

  container.innerHTML = `
  <div class="page-inner">
    <div class="flex items-center gap-3" style="margin-bottom:20px;">
      <button class="btn btn-ghost btn-sm" onclick="${diagState.step === 1 ? "renderDiagnosisPage(document.getElementById('main-content'))" : 'diagState.step--;renderNewPatientStep();'}">
        <i class="ph ph-arrow-left"></i> ${t('Back')}
      </button>
      <div>
        <div style="font-size:18px;font-weight:700;color:var(--gray-900);">${t('New Patient Registration')}</div>
        <div style="font-size:13px;color:var(--gray-400);">${t('Step')} ${diagState.step} ${t('of')} 5</div>
      </div>
    </div>
    ${stepperHTML}
    ${formHTML}
  </div>`;
}

function validateStep1() {
  const reqFields = ['np-name', 'np-age', 'np-gender', 'np-phone', 'np-village', 'np-district', 'np-state'];
  let valid = true;
  reqFields.forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.value.trim()) {
      el.style.borderColor = 'var(--risk-high)';
      valid = false;
    } else if (el) {
      el.style.borderColor = 'var(--gray-200)';
    }
  });
  if (!valid) {
    showToast(t('Please fill all required fields'), 'error');
    return;
  }
  
  diagState.newPatientData = {
    name: document.getElementById('np-name').value.trim(),
    age: document.getElementById('np-age').value.trim(),
    gender: document.getElementById('np-gender').value,
    phone: document.getElementById('np-phone').value.trim(),
    village: document.getElementById('np-village').value.trim(),
    district: document.getElementById('np-district').value.trim(),
    state: document.getElementById('np-state').value.trim()
  };
  
  diagState.step = 2;
  renderNewPatientStep();
}

function validateStep2() {
  const reqFields = ['np-blood-group', 'np-height', 'np-weight'];
  let valid = true;
  reqFields.forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.value.trim()) {
      el.style.borderColor = 'var(--risk-high)';
      valid = false;
    } else if (el) {
      el.style.borderColor = 'var(--gray-200)';
    }
  });
  
  if (!valid) {
    showToast(t('This field is required.'), 'error');
    return;
  }
  
  diagState.medicalHistoryData = {
    bloodGroup: document.getElementById('np-blood-group').value,
    height: parseInt(document.getElementById('np-height').value) || 0,
    weight: parseInt(document.getElementById('np-weight').value) || 0,
    pregnancyStatus: document.getElementById('np-pregnancy-status')?.value || '',
    allergies: document.getElementById('np-allergies')?.value || '',
    conditions: document.getElementById('np-conditions')?.value || '',
    medications: document.getElementById('np-medications')?.value || '',
    surgeries: document.getElementById('np-surgeries')?.value || '',
    vaccination: document.getElementById('np-vaccination')?.value || ''
  };
  
  diagState.step = 3;
  renderNewPatientStep();
}

function newPatientStep1() {
  const generatedId = diagState.newPatientId;
  return `
  <div class="card">
    <div class="card-body">
      <div class="flex items-center gap-3" style="margin-bottom:20px;">
        <div style="width:40px;height:40px;background:var(--primary-light);border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:20px;color:var(--primary);">
          <i class="ph ph-identification-card"></i>
        </div>
        <div>
          <div style="font-weight:700;font-size:16px;">${t('Patient Basic Details')}</div>
          <div style="font-size:13px;color:var(--gray-400);">${t('Identity information only')}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Full Name')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-user input-icon"></i>
            <input type="text" class="form-input" placeholder="${t("Patient's full name")}" id="np-name"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Age')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-calendar input-icon"></i>
            <input type="number" class="form-input" placeholder="${t('Age in years')}" id="np-age" min="0" max="120"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Gender')} <span class="req">*</span></label>
          <select class="form-select" id="np-gender">
            <option value="">${t('Select gender')}</option>
            <option>${t('Male')}</option><option>${t('Female')}</option><option>${t('Other')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Phone Number')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-phone input-icon"></i>
            <input type="tel" class="form-input" placeholder="+91 XXXXX XXXXX" id="np-phone"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Emergency Contact Number')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-phone-call input-icon"></i>
            <input type="tel" class="form-input" placeholder="+91 XXXXX XXXXX" id="np-emergency-phone"/>
          </div>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Village / Address')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-map-pin input-icon"></i>
            <input type="text" class="form-input" placeholder="${t('Village or locality name')}" id="np-village"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('District')} <span class="req">*</span></label>
          <input type="text" class="form-input" placeholder="${t('District')}" id="np-district"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('State')} <span class="req">*</span></label>
          <input type="text" class="form-input" placeholder="${t('State')}" id="np-state"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Auto-generated Patient ID')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-barcode input-icon"></i>
            <input type="text" class="form-input" value="${generatedId}" disabled style="background:var(--gray-50);"/>
          </div>
        </div>
      </div>
      <div class="flex gap-3" style="margin-top:24px;justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="renderDiagnosisPage(document.getElementById('main-content'))">${t('Cancel')}</button>
        <button class="btn btn-primary" onclick="validateStep1()">
          ${t('Next: Medical History')} <i class="ph ph-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>`;
}

function newPatientStep2() {
  return `
  <div class="card">
    <div class="card-body">
      <div class="flex items-center gap-3" style="margin-bottom:20px;">
        <div style="width:40px;height:40px;background:var(--accent-light);border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:20px;color:var(--accent-dark);">
          <i class="ph ph-first-aid-kit"></i>
        </div>
        <div>
          <div style="font-weight:700;font-size:16px;">${t('Medical History')}</div>
          <div style="font-size:13px;color:var(--gray-400);">${t('Past medical records and history')}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="form-group">
          <label class="form-label">${t('Blood Group')} <span class="req">*</span></label>
          <select class="form-select" id="np-blood-group">
            <option value="">${t('Select blood group')}</option>
            <option>A+</option><option>A-</option>
            <option>B+</option><option>B-</option>
            <option>O+</option><option>O-</option>
            <option>AB+</option><option>AB-</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Height (cm)')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-ruler input-icon"></i>
            <input type="number" id="np-height" class="form-input" placeholder="${t('e.g. 165')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Weight (kg)')} <span class="req">*</span></label>
          <div class="input-icon-wrap">
            <i class="ph ph-scales input-icon"></i>
            <input type="number" id="np-weight" class="form-input" placeholder="${t('e.g. 65')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Pregnancy Status')}</label>
          <select class="form-select" id="np-pregnancy-status">
            <option value="">${t('Not applicable')}</option>
            <option>${t('Not pregnant')}</option>
            <option>${t('Pregnant (1st trimester)')}</option>
            <option>${t('Pregnant (2nd trimester)')}</option>
            <option>${t('Pregnant (3rd trimester)')}</option>
            <option>${t('Postpartum (<6 months)')}</option>
          </select>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Known Allergies')}</label>
          <input type="text" id="np-allergies" class="form-input" placeholder="${t('e.g. Penicillin, Sulfa drugs, Dust (write \'none\' if no known allergies)')}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Existing Diseases/Chronic Conditions')}</label>
          <input type="text" id="np-conditions" class="form-input" placeholder="${t('e.g. Diabetes, Hypertension, Asthma, TB')}"/>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Current Medications')}</label>
          <textarea class="form-textarea" id="np-medications" placeholder="${t('List any medications patient is currently taking...')}"></textarea>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Previous Surgeries/Major Illness')}</label>
          <textarea class="form-textarea" id="np-surgeries" placeholder="${t('Details of any past surgeries or major illnesses...')}"></textarea>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Vaccination Status')}</label>
          <input type="text" id="np-vaccination" class="form-input" placeholder="${t('e.g. Fully vaccinated for COVID-19, TT updated')}"/>
        </div>
      </div>
      <div class="flex gap-3" style="margin-top:24px;justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="diagState.step=1;renderNewPatientStep();">
          <i class="ph ph-arrow-left"></i> ${t('Back')}
        </button>
        <button class="btn btn-primary" onclick="validateStep2()">
          ${t('Next: Visit Details')} <i class="ph ph-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>`;
}

function validateStep3() {
  const ccInput = document.getElementById('np-chief-complaint');
  const startedDate = document.getElementById('np-started-date');
  const duration = document.getElementById('np-duration');
  const severity = document.getElementById('np-severity');

  const reqFields = [
    { el: ccInput, errId: 'np-chief-complaint-error' },
    { el: startedDate, errId: null },
    { el: duration, errId: null },
    { el: severity, errId: null }
  ];
  
  let valid = true;
  reqFields.forEach(f => {
    if (f.el && !f.el.value.trim()) {
      f.el.style.borderColor = 'var(--risk-high)';
      if (f.errId) {
        const errEl = document.getElementById(f.errId);
        if (errEl) errEl.style.display = 'block';
      }
      valid = false;
    } else if (f.el) {
      f.el.style.borderColor = 'var(--gray-200)';
      if (f.errId) {
        const errEl = document.getElementById(f.errId);
        if (errEl) errEl.style.display = 'none';
      }
    }
  });

  if (!valid) {
    showToast(t('Please fill all required fields'), 'error');
    return;
  }
  
  // Save all visit details
  diagState.visitData = {
    chief_complaint: ccInput.value.trim(),
    started_date: startedDate.value.trim(),
    severity: severity.value,
    duration: duration.value,
    vitals: {
      temperature: document.getElementById('np-temp')?.value || '',
      blood_pressure: document.getElementById('np-bp')?.value || '',
      pulse: document.getElementById('np-pulse')?.value || '',
      spo2: document.getElementById('np-spo2')?.value || '',
      resp_rate: document.getElementById('np-resp')?.value || ''
    }
  };
  diagState.step = 4;
  renderNewPatientStep();
}

function newPatientStep3() {
  return `
  <div class="card">
    <div class="card-body">
      <div class="flex items-center gap-3" style="margin-bottom:20px;">
        <div style="width:40px;height:40px;background:#ede9fe;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:20px;color:#5b21b6;">
          <i class="ph ph-clipboard-text"></i>
        </div>
        <div>
          <div style="font-weight:700;font-size:16px;">${t('Current Visit Details')}</div>
          <div style="font-size:13px;color:var(--gray-400);">${t('Vitals and main complaint')}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Chief Complaint/Main Problem')} <span class="req">*</span></label>
          <input type="text" id="np-chief-complaint" class="form-input" placeholder="${t('What is the patient complaining about today?')}"/>
          <div id="np-chief-complaint-error" style="color:var(--risk-high); font-size:12px; margin-top:4px; display:none;">${t('Chief complaint is required.')}</div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Symptoms Started Date')} <span class="req">*</span></label>
          <input type="date" id="np-started-date" class="form-input"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Symptom Duration')} <span class="req">*</span></label>
          <select class="form-select" id="np-duration">
            <option value="">${t('Select duration')}</option>
            <option>${t('Less than 1 day')}</option>
            <option>${t('1-3 days')}</option><option>${t('4-7 days')}</option>
            <option>${t('1-2 weeks')}</option><option>${t('More than 2 weeks')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Severity Level')} <span class="req">*</span></label>
          <select class="form-select" id="np-severity">
            <option value="">${t('Select severity')}</option>
            <option>${t('Mild')}</option><option>${t('Moderate')}</option><option>${t('Severe')}</option><option>${t('Critical')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Temperature (°F)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-thermometer input-icon"></i>
            <input type="number" id="np-temp" class="form-input" placeholder="${t('e.g. 98.6')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Blood Pressure (mmHg)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-activity input-icon"></i>
            <input type="text" id="np-bp" class="form-input" placeholder="${t('e.g. 120/80')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Pulse Rate (bpm)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-heartbeat input-icon"></i>
            <input type="number" id="np-pulse" class="form-input" placeholder="${t('e.g. 72')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Oxygen Level SpO2 (%)')}</label>
          <input type="number" id="np-spo2" class="form-input" placeholder="${t('e.g. 98')}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Respiratory Rate (bpm)')}</label>
          <input type="number" id="np-resp" class="form-input" placeholder="${t('e.g. 16')}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Travel History')}</label>
          <input type="text" class="form-input" placeholder="${t('Recent travel to affected areas?')}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Contact with Sick Person')}</label>
          <select class="form-select">
            <option value="">${t('Select')}</option>
            <option>${t('Yes')}</option><option>${t('No')}</option><option>${t('Unknown')}</option>
          </select>
        </div>
      </div>
      <div class="flex gap-3" style="margin-top:24px;justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="diagState.step=2;renderNewPatientStep();">
          <i class="ph ph-arrow-left"></i> ${t('Back')}
        </button>
        <button class="btn btn-primary" onclick="validateStep3()">
          ${t('Next: Symptoms & Image')} <i class="ph ph-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>`;
}

function newPatientStep4() {
  return `
  <div class="card">
    <div class="card-body">
      <div style="font-weight:700;font-size:16px;margin-bottom:8px;color:var(--primary);">${t('Final Clinical Assessment')}</div>
      <div style="font-size:13px;color:var(--gray-500);margin-bottom:24px;">${t('Provide detailed symptom notes and upload any relevant medical documents for AI analysis.')}</div>

      <div class="form-group" style="margin-bottom:24px;">
        <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Current Symptom Notes')} <span class="req">*</span></label>
        <textarea class="form-textarea" id="np-symptom-notes" placeholder="${t('Describe the symptoms in more detail (e.g., Fever since 3 days, cough with phlegm...)')}" style="min-height:120px;"></textarea>
        <div id="np-symptom-notes-error" style="color:var(--risk-high); font-size:12px; margin-top:4px; display:none;">${t('Symptom notes are required for AI analysis.')}</div>
      </div>

      <div class="form-group" style="margin-bottom:24px;">
        <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Medical Image Upload')} <span class="text-muted" style="font-weight:400;">(${t('Optional')})</span></label>
        <div style="font-size:12px;color:var(--gray-500);margin-bottom:8px;">${t('Upload X-ray, skin image, lab report, or prescription')}</div>
        <input type="file" id="medical-file-upload" accept="image/jpeg,image/png,application/pdf" style="display:none;" onchange="handleMedicalFileUpload(event)" />
        <div style="border:2px dashed var(--gray-200);border-radius:var(--radius-md);padding:24px;text-align:center;cursor:pointer;transition:var(--transition);position:relative;background:var(--gray-50);" onmouseover="this.style.borderColor='var(--primary)';this.style.background='#fff';" onmouseout="this.style.borderColor='var(--gray-200)';this.style.background='var(--gray-50)';" onclick="document.getElementById('medical-file-upload').click()">
          ${!diagState.uploadedFile ? `
            <i class="ph ph-cloud-arrow-up" style="font-size:36px;color:var(--primary);margin-bottom:8px;display:block;"></i>
            <div style="font-size:14px;font-weight:600;color:var(--gray-700);">${t('Click to upload or drag & drop')}</div>
            <div style="font-size:12px;color:var(--gray-400);margin-top:4px;">${t('JPEG, PNG, PDF up to 10MB')}</div>
          ` : `
            ${diagState.uploadedFileUrl ? `<img src="${diagState.uploadedFileUrl}" style="max-height:160px;max-width:100%;border-radius:var(--radius-md);margin:0 auto 12px;display:block;box-shadow:var(--shadow-md);"/>` : `<i class="ph ph-file-pdf" style="font-size:48px;color:var(--risk-high);margin-bottom:10px;display:block;"></i>`}
            <div style="font-size:14px;font-weight:700;color:var(--gray-900);">${diagState.uploadedFile.name}</div>
            <div style="font-size:11px;color:var(--gray-500);margin-top:2px;">${(diagState.uploadedFile.size / 1024 / 1024).toFixed(2)} MB</div>
            <button type="button" class="btn btn-sm btn-danger" style="margin-top:12px;" onclick="removeMedicalFileUpload(event)"><i class="ph ph-trash"></i> ${t('Remove File')}</button>
          `}
        </div>
      </div>

      <div class="form-group" style="margin-bottom:32px;">
        <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Healthcare Worker Observations')}</label>
        <textarea class="form-textarea" id="np-worker-notes" placeholder="${t('Add any additional clinical observations or notes for the specialist...')}" style="min-height:80px;"></textarea>
      </div>

      <div class="flex gap-3" style="justify-content:flex-end;border-top:1px solid var(--gray-100);padding-top:24px;">
        <button class="btn btn-ghost" onclick="diagState.step=3;renderNewPatientStep();">
          <i class="ph ph-arrow-left"></i> ${t('Back')}
        </button>
        <button class="btn btn-primary btn-lg" onclick="runNewPatientDiagnosis();" style="min-width:200px;">
          <i class="ph ph-brain"></i> ${t('Run AI Diagnosis')}
        </button>
      </div>
    </div>
  </div>`;
}

// ── Run AI Diagnosis (New Patient) ────────────────────────────
async function runNewPatientDiagnosis() {
  const container = document.getElementById('main-content');

  // Collect current inputs
  const symptomNotesEl = document.getElementById('np-symptom-notes');
  const symptomNotes = symptomNotesEl?.value.trim() || '';
  const workerNotes  = document.getElementById('np-worker-notes')?.value.trim() || '';
  const visit = diagState.visitData || {};

  // Validate required fields for diagnosis
  if (!symptomNotes) {
    if (symptomNotesEl) {
      symptomNotesEl.style.borderColor = 'var(--risk-high)';
      const err = document.getElementById('np-symptom-notes-error');
      if (err) err.style.display = 'block';
    }
    showToast(t('Please provide symptom notes'), 'error');
    return;
  }

  // Persist to state
  diagState.symptomsCollected = symptomNotes;
  diagState.workerNotes = workerNotes;

  // Show loader
  diagState.step = 5;
  container.innerHTML = `
  <div class="page-inner" style="display:flex;align-items:center;justify-content:center;min-height:400px;">
    <div style="text-align:center;">
      <div class="loader-spinner" style="width:60px;height:60px;border:4px solid var(--primary-light);border-top-color:var(--primary);border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 20px;"></div>
      <div style="font-size:18px;font-weight:700;color:var(--gray-800);margin-bottom:8px;">${t('Running AI Diagnosis...')}</div>
      <div style="font-size:13px;color:var(--gray-400);">${t('Analyzing symptoms and generating report')}</div>
    </div>
  </div>
  <style>@keyframes spin{to{transform:rotate(360deg)}}</style>`;

  try {
    const baseUrl = 'http://127.0.0.1:8000';
    const mh = diagState.medicalHistoryData || {};
    const visit = diagState.visitData || {};
    const symptoms = diagState.symptomsCollected || '';
    const notes = diagState.workerNotes || '';
    
    let uploadedImagePath = null;
    
    if (diagState.uploadedFile) {
      console.log("BioSync: Starting image upload...");
      const formData = new FormData();
      formData.append('file', diagState.uploadedFile);
      try {
        const uploadRes = await fetch(`${baseUrl}/api/upload-image`, {
          method: 'POST',
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          uploadedImagePath = uploadData.file_path;
          console.log("BioSync: Image uploaded successfully:", uploadedImagePath);
        } else {
          console.error("BioSync: Image upload failed with status:", uploadRes.status);
        }
      } catch (uErr) {
        console.error("BioSync: Image upload exception:", uErr);
      }
    }

    const payload = {
      symptoms: symptoms,
      chief_complaint: visit.chief_complaint || '',
      severity: visit.severity || 'Mild',
      duration: visit.duration || '1-3 days',
      started_date: visit.started_date || '',
      vitals: visit.vitals || {},
      history: mh.conditions || '',
      notes: notes,
      image_path: uploadedImagePath
    };

    console.log("BioSync: Sending diagnosis request...", payload);

    const res = await fetch(`${baseUrl}/api/diagnosis/new`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(()=>({}));
      throw new Error(errData.detail || 'Diagnosis failed. Please check backend connection.');
    }
    
    const result = await res.json();
    console.log("BioSync: Diagnosis result received:", result);
    
    diagState.aiResult = result.diagnosis;
    renderNewPatientStep();
  } catch (err) {
    console.error('BioSync: Diagnosis execution error:', err);
    showToast(t(err.message || 'An unexpected error occurred during diagnosis'), 'error');
    diagState.step = 4;
    renderNewPatientStep();
  }
}

function getRiskBadgeClass(riskLevel) {
  const rl = (riskLevel || '').toLowerCase();
  if (rl.includes('critical') || rl.includes('high')) return 'badge-high';
  if (rl.includes('low')) return 'badge-low';
  return 'badge-medium';
}

function newPatientStep5() {
  const generatedId = diagState.newPatientId;
  const pName = diagState.newPatientData?.name || t('New Patient');
  const initials = pName !== t('New Patient') ? pName.split(' ').map(n => n[0] || '').join('').substring(0, 2).toUpperCase() : 'NP';
  const ai = diagState.aiResult;

  const conditions = ai ? (ai.possible_conditions || []).join(', ') : t('Pending AI Diagnosis');
  const riskLevel  = ai ? (ai.risk_level || 'Low') : 'Low';
  const confidence = ai ? Math.round((ai.confidence_score || 0) * 100) : 0;
  const explanation = ai ? (ai.explanation || '') : t('Awaiting diagnostic data...');
  const tests      = ai ? (ai.recommended_tests || []).join(', ') : t('Clinical observation');
  const care       = ai ? (ai.care_advice || '') : t('Follow general wellness advice');
  const referral   = ai ? (ai.referral_suggestion || '') : t('Routine follow-up');
  const imgFinding = ai ? (ai.image_finding || '') : '';
  const badgeCls   = getRiskBadgeClass(riskLevel);

  return `
  <div style="display:flex;flex-direction:column;gap:20px;">
    <div class="patient-mini-card">
      <div class="patient-mini-avatar">${initials}</div>
      <div class="patient-mini-info">
        <div class="pname">${pName}</div>
        <div class="pmeta">${t('ID:')} ${generatedId} · ${t('Just Registered')}</div>
      </div>
      <div class="patient-mini-badges badge ${badgeCls}">${t('AI Result Ready')}</div>
    </div>

    <div class="ai-result-card">
      <div class="ai-result-header">
        <div class="ai-result-icon"><i class="ph ph-brain"></i></div>
        <div>
          <div style="font-weight:700;font-size:17px;">${t('Possible Conditions')}</div>
          <div style="font-size:13px;color:var(--gray-500);">${t('AI Prediction based on symptoms and vitals')}</div>
        </div>
        <div style="margin-left:auto;">
          <span class="badge ${badgeCls}"><i class="ph ph-warning-circle"></i> ${t(riskLevel)} ${t('Risk')}</span>
        </div>
      </div>
      <div class="ai-result-items">
        <div class="ai-result-item">
          <i class="ph ph-virus" style="font-size:22px;color:#ef4444;"></i>
          <div>
            <div style="font-weight:600;font-size:14px;">${conditions}</div>
            <div style="font-size:12px;color:var(--gray-400);">${explanation.substring(0,200)}</div>
          </div>
          <div class="confidence">${confidence}% ${t('Confidence')}</div>
        </div>
        ${imgFinding && imgFinding !== 'No image provided.' ? `
        <div class="ai-result-item">
          <i class="ph ph-image" style="font-size:22px;color:#6366f1;"></i>
          <div><div style="font-weight:600;font-size:14px;">${t('Image Finding')}</div>
          <div style="font-size:12px;color:var(--gray-400);">${imgFinding}</div></div>
        </div>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div style="font-weight:700;font-size:15px;margin-bottom:14px;"><i class="ph ph-lightbulb" style="color:var(--primary);"></i> ${t('AI Recommendations & Care Advice')}</div>
        <ul style="display:flex;flex-direction:column;gap:10px;">
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-test-tube" style="color:var(--accent);font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Recommended Tests')}:</strong> ${tests}</li>
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-check-circle" style="color:var(--accent);font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Care Advice')}:</strong> ${care}</li>
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-warning-circle" style="color:#ef4444;font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Referral')}:</strong> ${referral}</li>
        </ul>
      </div>
    </div>

    <div class="flex gap-3" style="flex-wrap:wrap;">
      <button class="btn btn-primary btn-lg" onclick="console.log('Generate Report clicked'); generateAndShowReport()">
        <i class="ph ph-file-text"></i> ${t('Generate Report')}
      </button>
      <button class="btn btn-accent btn-lg" onclick="navigate('hospitals')">
        <i class="ph ph-hospital"></i> ${t('Refer to Hospital')}
      </button>
      <button class="btn btn-outline btn-lg" onclick="saveNewPatientRecord()">
        <i class="ph ph-cloud-arrow-up"></i> ${t('Save Patient Record')}
      </button>
    </div>

    <div class="trust-banner">
      <i class="ph ph-info trust-icon"></i>
      <span><strong>${t('Reminder:')}</strong> ${t('This AI result is a preliminary support tool. Always apply your clinical judgment before prescribing or referring.')}</span>
    </div>
  </div>`;
}

async function saveNewPatientRecord() {
  const ai = diagState.aiResult;
  if (!ai) {
    showToast(t('No AI diagnosis result to save'), 'error');
    return;
  }
  
  const pd = diagState.newPatientData || {};
  const mh = diagState.medicalHistoryData || {};
  const visit = diagState.visitData || {};
  
  // Validation
  if (!pd.name || !diagState.symptomsCollected || !visit.chief_complaint) {
    showToast(t('Name, symptoms, and chief complaint are required to save'), 'error');
    return;
  }

  const savePayload = {
    worker_id: window.CURRENT_WORKER?.id || 'HW-0001',
    patient_data: {
      name: pd.name,
      age: parseInt(pd.age) || 0,
      gender: pd.gender || 'Unknown',
      phone: pd.phone || '',
      village: pd.village || '',
      district: pd.district || '',
      state: pd.state || '',
      bloodGroup: mh.bloodGroup || 'O+',
      height: parseInt(mh.height) || 0,
      weight: parseInt(mh.weight) || 0,
      medical_history: mh.conditions || ''
    },
    diagnosis_data: ai,
    visit_data: {
      chief_complaint: visit.chief_complaint,
      symptoms: diagState.symptomsCollected,
      duration: visit.duration || '',
      severity: visit.severity || '',
      started_date: visit.started_date || '',
      vitals: visit.vitals || {},
      notes: diagState.workerNotes
    }
  };

  try {
    const baseUrl = 'http://127.0.0.1:8000';
    const res = await fetch(`${baseUrl}/api/records/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savePayload)
    });

    if (!res.ok) throw new Error('Failed to save patient record');
    
    showToast(t('Saved successfully'), 'success');
    if (typeof syncBackendData === 'function') await syncBackendData();
    navigate('records');
  } catch (err) {
    console.error('Save error:', err);
    showToast(t(err.message), 'error');
  }
}

/* ══════════════════════════════════════════════════════════════
   FLOW B: EXISTING PATIENT
══════════════════════════════════════════════════════════════ */
function startExistingPatientFlow() {
  diagState.flow = 'existing';
  diagState.selectedPatient = null;
  renderExistingPatientSearch();
}

function renderExistingPatientSearch() {
  const container = document.getElementById('main-content');
  container.innerHTML = `
  <div class="page-inner">
    <div class="flex items-center gap-3" style="margin-bottom:20px;">
      <button class="btn btn-ghost btn-sm" onclick="renderDiagnosisPage(document.getElementById('main-content'))">
        <i class="ph ph-arrow-left"></i> ${t('Back')}
      </button>
      <div>
        <div style="font-size:18px;font-weight:700;color:var(--gray-900);">${t('Existing Patient')}</div>
        <div style="font-size:13px;color:var(--gray-400);">${t('Search to find and continue patient care')}</div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="card" style="margin-bottom:20px;">
      <div class="card-body">
        <div style="font-weight:600;font-size:15px;margin-bottom:14px;">${t('Search Patient')}</div>
        <div class="flex gap-3" style="margin-bottom:14px;flex-wrap:wrap;">
          <select class="form-select" style="width:auto;min-width:160px;" id="search-type">
            <option value="name">${t('By Name')}</option>
            <option value="phone">${t('By Mobile Number')}</option>
            <option value="id">${t('By Patient ID')}</option>
          </select>
          <div class="search-bar" style="flex:1;min-width:200px;">
            <i class="ph ph-magnifying-glass search-icon"></i>
            <input type="text" id="patient-search-input" placeholder="${t('Enter name, phone or patient ID...')}" oninput="filterPatients(this.value)"/>
          </div>
        </div>
        <div style="font-size:12px;color:var(--gray-400);"><i class="ph ph-info"></i> ${t('Search by name for easiest access · Mobile number is practical · Patient ID avoids duplicates')}</div>
      </div>
    </div>

    <!-- Recent Patients -->
    <div style="font-weight:700;font-size:16px;margin-bottom:14px;color:var(--gray-800);">
      <i class="ph ph-clock-clockwise" style="color:var(--primary);"></i> ${t('Recent Patients')}
    </div>
    <div id="patient-search-results" style="display:flex;flex-direction:column;gap:12px;">
      ${PATIENTS.map(p => patientSearchCard(p)).join('')}
    </div>
  </div>`;
}

function patientSearchCard(p) {
  return `
  <div class="card card-hover" onclick="selectExistingPatient('${p.id || p.patient_id}')" style="cursor:pointer;">
    <div class="card-body" style="padding:16px 20px;">
      <div class="flex items-center gap-12" style="gap:14px;">
        ${getInitialsAvatarHTML(p.initials, p.avatarColor, 46)}
        <div style="flex:1;">
          <div style="font-weight:700;font-size:15px;color:var(--gray-900);">${p.name}</div>
          <div style="font-size:13px;color:var(--gray-500);margin-top:2px;">${p.id} · ${p.age} ${t('yrs')} · ${t(p.gender)} · ${p.village}</div>
          <div style="font-size:12px;color:var(--gray-400);margin-top:3px;">${t('Last visit:')} ${formatDate(p.lastVisit)} · ${t('Ph:')} ${p.phone}</div>
        </div>
        <div style="text-align:right;">
          ${getRiskBadgeHTML(p.risk)}
          <div style="font-size:12px;color:var(--gray-400);margin-top:6px;">${p.visits} ${t('visit(s)')}</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); selectExistingPatient('${p.id || p.patient_id}')">
          ${t('Open')} <i class="ph ph-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>`;
}

function filterPatients(query) {
  const type = document.getElementById('search-type').value;
  const q = query.toLowerCase();
  const results = PATIENTS.filter(p => {
    if (!q) return true;
    if (type === 'name')  return p.name.toLowerCase().includes(q);
    if (type === 'phone') return p.phone.includes(q);
    if (type === 'id')    return p.id.toLowerCase().includes(q);
    return true;
  });
  document.getElementById('patient-search-results').innerHTML =
    results.length ? results.map(p => patientSearchCard(p)).join('') :
    `<div style="text-align:center;padding:40px;color:var(--gray-400);">
      <i class="ph ph-user-circle-minus" style="font-size:48px;margin-bottom:12px;display:block;"></i>
      ${t('No patients found matching')} "${query}"
    </div>`;
}

function selectExistingPatient(pid) {
  const p = PATIENTS.find(p => (p.id === pid || p.patient_id === pid));
  if (!p) {
    console.error('Patient selection failed: Patient not found for ID', pid);
    showToast(t('Patient not found'), 'error');
    return;
  }
  
  diagState.selectedPatient = p;
  diagState.flow = 'existing';
  diagState.step = 1;

  // Update URL to reflect the selected patient
  const url = new URL(window.location);
  url.searchParams.set('page', 'diagnosis');
  url.searchParams.set('flow', 'existing');
  url.searchParams.set('patientId', pid);
  window.history.pushState({ pid }, '', url);

  renderExistingPatientStep();
}

function renderExistingPatientStep() {
  const p = diagState.selectedPatient;
  if (!p) return;
  const container = document.getElementById('main-content');
  const steppers = [
    { label: t('Patient Info'), num: 1 },
    { label: t('Symptoms'), num: 2 },
    { label: t('Image Upload'), num: 3 },
    { label: t('AI Result'), num: 4 },
    { label: t('Report'), num: 5 }
  ];

  let formHTML = '';
  if      (diagState.step === 1) formHTML = existingPatientStep1();
  else if (diagState.step === 2) formHTML = existingPatientStep2();
  else if (diagState.step === 3) formHTML = existingPatientStep3();
  else if (diagState.step === 4) formHTML = existingPatientStep4();
  else if (diagState.step === 5) formHTML = existingPatientStep5();

  container.innerHTML = `
  <div class="page-inner">
    <div class="flex items-center gap-3" style="margin-bottom:20px;">
      <button class="btn btn-ghost btn-sm" onclick="${diagState.step === 1 ? 'renderExistingPatientSearch()' : 'diagState.step--;renderExistingPatientStep();'}">
        <i class="ph ph-arrow-left"></i> ${t('Back')}
      </button>
      <div>
        <div style="font-size:18px;font-weight:700;">${t('Continue Diagnosis')} — ${p.name}</div>
        <div style="font-size:13px;color:var(--gray-400);">${t('Step')} ${diagState.step} ${t('of')} 5</div>
      </div>
    </div>
    ${buildStepper(steppers, diagState.step)}
    ${formHTML}
  </div>`;
}

function existingPatientStep1() {
  const p = diagState.selectedPatient;
  const getVal = (val) => (val !== undefined && val !== null && val !== '') ? val : t('Not available');

  return `
    <div class="card">
      <div class="card-body">
        <div style="font-weight:700;font-size:16px;margin-bottom:20px;">${t('Patient Information')}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
          <div><label class="form-label">${t('Full Name')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.name)}</div></div>
          <div><label class="form-label">${t('Patient ID')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.id)}</div></div>
          <div><label class="form-label">${t('Age')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.age)}</div></div>
          <div><label class="form-label">${t('Gender')}</label><div class="form-input" style="background:var(--gray-50);">${t(getVal(p.gender))}</div></div>
          <div><label class="form-label">${t('Village')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.village)}</div></div>
          <div><label class="form-label">${t('Phone')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.phone)}</div></div>
          <div><label class="form-label">${t('Last Visit')}</label><div class="form-input" style="background:var(--gray-50);">${formatDate(p.lastVisit)}</div></div>
          <div><label class="form-label">${t('Total Visits')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.visits)}</div></div>
          <div><label class="form-label">${t('Risk Level')}</label><div style="padding-top:8px;">${getRiskBadgeHTML(p.risk)}</div></div>
          <div style="grid-column:1/-1;"><label class="form-label">${t('Previous Diagnosis')}</label><div class="form-input" style="background:var(--gray-50);">${getVal(p.diagnosis)}</div></div>
          <div style="grid-column:1/-1;"><label class="form-label">${t('Previous Symptoms')}</label><div class="form-input" style="background:var(--gray-50);">${p.symptoms && p.symptoms.length ? p.symptoms.join(', ') : t('None recorded')}</div></div>
        </div>
        <div class="flex gap-3" style="margin-top:24px;justify-content:flex-end;">
          <button class="btn btn-primary" onclick="diagState.step=2;renderExistingPatientStep();">
            ${t('Next: Current Symptoms')} <i class="ph ph-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>`;
}

function existingPatientStep2() {
  return `
  <div class="card">
    <div class="card-body">
      <div class="flex items-center gap-3" style="margin-bottom:20px;">
        <div style="width:40px;height:40px;background:#ede9fe;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:20px;color:#5b21b6;">
          <i class="ph ph-clipboard-text"></i>
        </div>
        <div>
          <div style="font-weight:700;font-size:16px;">${t('Current Visit Details')}</div>
          <div style="font-size:13px;color:var(--gray-400);">${t('Vitals and main complaint')}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="form-group" style="grid-column:1/-1;">
          <label class="form-label">${t('Chief Complaint/Main Problem')} <span class="req">*</span></label>
          <input type="text" id="ep-chief-complaint" class="form-input" placeholder="${t('What is the patient complaining about today?')}"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Symptoms Started Date')} <span class="req">*</span></label>
          <input type="date" id="ep-started-date" class="form-input"/>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Symptom Duration')} <span class="req">*</span></label>
          <select class="form-select" id="ep-duration">
            <option value="">${t('Select duration')}</option>
            <option>${t('Less than 1 day')}</option>
            <option>${t('1-3 days')}</option><option>${t('4-7 days')}</option>
            <option>${t('1-2 weeks')}</option><option>${t('More than 2 weeks')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Severity Level')} <span class="req">*</span></label>
          <select class="form-select" id="ep-severity">
            <option value="">${t('Select severity')}</option>
            <option>${t('Mild')}</option><option>${t('Moderate')}</option><option>${t('Severe')}</option><option>${t('Critical')}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Temperature (°F)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-thermometer input-icon"></i>
            <input type="number" id="ep-temp" class="form-input" placeholder="${t('e.g. 98.6')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Blood Pressure (mmHg)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-activity input-icon"></i>
            <input type="text" id="ep-bp" class="form-input" placeholder="${t('e.g. 120/80')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Pulse Rate (bpm)')}</label>
          <div class="input-icon-wrap">
            <i class="ph ph-heartbeat input-icon"></i>
            <input type="number" id="ep-pulse" class="form-input" placeholder="${t('e.g. 72')}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('Oxygen Level SpO2 (%)')}</label>
          <input type="number" id="ep-spo2" class="form-input" placeholder="${t('e.g. 98')}"/>
        </div>
      </div>
      <div class="flex gap-3" style="margin-top:24px;justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="diagState.step=1;renderExistingPatientStep();"><i class="ph ph-arrow-left"></i> ${t('Back')}</button>
        <button class="btn btn-primary" onclick="validateExistingStep2()">
          ${t('Next: Symptoms & Image')} <i class="ph ph-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>`;
}

function validateExistingStep2() {
  const ccInput = document.getElementById('ep-chief-complaint');
  const startedDate = document.getElementById('ep-started-date');
  const duration = document.getElementById('ep-duration');
  const severity = document.getElementById('ep-severity');
  
  if (!ccInput.value.trim() || !startedDate.value || !duration.value || !severity.value) {
    showToast(t('Please fill all required fields'), 'error');
    return;
  }
  
  diagState.visitData = {
    chief_complaint: ccInput.value.trim(),
    started_date: startedDate.value,
    duration: duration.value,
    severity: severity.value,
    vitals: {
      temp: document.getElementById('ep-temp')?.value,
      bp: document.getElementById('ep-bp')?.value,
      pulse: document.getElementById('ep-pulse')?.value,
      spo2: document.getElementById('ep-spo2')?.value
    }
  };
  diagState.step = 3;
  renderExistingPatientStep();
}

function existingPatientStep3() {
  return `
    <div class="card">
      <div class="card-body">
        <div style="font-weight:700;font-size:16px;margin-bottom:8px;color:var(--primary);">${t('Final Clinical Assessment')}</div>
        <div style="font-size:13px;color:var(--gray-500);margin-bottom:24px;">${t('Provide current symptom notes and upload any relevant medical documents for AI analysis.')}</div>
        
        <div class="form-group" style="margin-bottom:24px;">
          <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Current Symptom Notes')} <span class="req">*</span></label>
          <textarea class="form-textarea" id="ex-symptom-notes" placeholder="${t('Describe the symptoms in more detail (e.g., Fever since 2 days, chest pain on exertion...)')}" style="min-height:120px;"></textarea>
          <div id="ex-symptom-notes-error" style="color:var(--risk-high); font-size:12px; margin-top:4px; display:none;">${t('Symptom notes are required for AI analysis.')}</div>
        </div>

        <div class="form-group" style="margin-bottom:24px;">
          <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Medical Image Upload')} <span class="text-muted" style="font-weight:400;">(${t('Optional')})</span></label>
          <div style="font-size:12px;color:var(--gray-500);margin-bottom:8px;">${t('Upload X-ray, skin image, lab report, or prescription')}</div>
          <input type="file" id="ep-medical-file-upload" accept="image/jpeg,image/png,application/pdf" style="display:none;" onchange="handleMedicalFileUpload(event)" />
          <div style="border:2px dashed var(--gray-200);border-radius:var(--radius-md);padding:24px;text-align:center;cursor:pointer;transition:var(--transition);position:relative;background:var(--gray-50);" onmouseover="this.style.borderColor='var(--primary)';this.style.background='#fff';" onmouseout="this.style.borderColor='var(--gray-200)';this.style.background='var(--gray-50)';" onclick="document.getElementById('ep-medical-file-upload').click()">
            ${!diagState.uploadedFile ? `
              <i class="ph ph-cloud-arrow-up" style="font-size:36px;color:var(--primary);margin-bottom:8px;display:block;"></i>
              <div style="font-size:14px;font-weight:600;color:var(--gray-700);">${t('Click to upload or drag & drop')}</div>
              <div style="font-size:12px;color:var(--gray-400);margin-top:4px;">${t('JPEG, PNG, PDF up to 10MB')}</div>
            ` : `
              ${diagState.uploadedFileUrl ? `<img src="${diagState.uploadedFileUrl}" style="max-height:160px;max-width:100%;border-radius:var(--radius-md);margin:0 auto 12px;display:block;box-shadow:var(--shadow-md);"/>` : `<i class="ph ph-file-pdf" style="font-size:48px;color:var(--risk-high);margin-bottom:10px;display:block;"></i>`}
              <div style="font-size:14px;font-weight:700;color:var(--gray-900);">${diagState.uploadedFile.name}</div>
              <div style="font-size:11px;color:var(--gray-500);margin-top:2px;">${(diagState.uploadedFile.size / 1024 / 1024).toFixed(2)} MB</div>
              <button type="button" class="btn btn-sm btn-danger" style="margin-top:12px;" onclick="removeMedicalFileUpload(event)"><i class="ph ph-trash"></i> ${t('Remove File')}</button>
            `}
          </div>
        </div>
        
        <div class="form-group" style="margin-bottom:32px;">
          <label class="form-label" style="font-size:14px;color:var(--gray-800);">${t('Healthcare Worker Observations')}</label>
          <textarea class="form-textarea" id="ex-worker-notes" placeholder="${t('Add any additional clinical observations or notes for the specialist...')}" style="min-height:80px;"></textarea>
        </div>
        
        <div class="flex gap-3" style="justify-content:flex-end;border-top:1px solid var(--gray-100);padding-top:24px;">
          <button class="btn btn-ghost" onclick="diagState.step=2;renderExistingPatientStep();"><i class="ph ph-arrow-left"></i> ${t('Back')}</button>
          <button class="btn btn-primary btn-lg" onclick="runExistingPatientDiagnosis();" style="min-width:200px;">
            <i class="ph ph-brain"></i> ${t('Run AI Diagnosis')}
          </button>
        </div>
      </div>
    </div>`;
}

async function runExistingPatientDiagnosis() {
  const container = document.getElementById('main-content');
  const p = diagState.selectedPatient;
  if (!p) return;

  const symptomNotesEl = document.getElementById('ex-symptom-notes');
  const symptomNotes = symptomNotesEl?.value.trim() || '';
  const workerNotes  = document.getElementById('ex-worker-notes')?.value.trim() || '';
  
  if (!symptomNotes) {
    if (symptomNotesEl) symptomNotesEl.style.borderColor = 'var(--risk-high)';
    showToast(t('Please provide symptom notes'), 'error');
    return;
  }

  diagState.symptomsCollected = symptomNotes;
  diagState.workerNotes = workerNotes;

  // Show loader
  diagState.step = 4;
  container.innerHTML = `
  <div class="page-inner" style="display:flex;align-items:center;justify-content:center;min-height:400px;">
    <div style="text-align:center;">
      <div class="loader-spinner" style="width:60px;height:60px;border:4px solid var(--primary-light);border-top-color:var(--primary);border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 20px;"></div>
      <div style="font-size:18px;font-weight:700;color:var(--gray-800);margin-bottom:8px;">${t('Running AI Diagnosis...')}</div>
      <div style="font-size:13px;color:var(--gray-400);">${t('Analyzing symptoms and generating report')}</div>
    </div>
  </div>
  <style>@keyframes spin{to{transform:rotate(360deg)}}</style>`;

  try {
    const baseUrl = 'http://127.0.0.1:8000';
    const p = diagState.selectedPatient;
    const visit = diagState.visitData || {};
    const symptoms = diagState.symptomsCollected || '';
    const notes = diagState.workerNotes || '';
    
    if (!p) throw new Error('Patient selection lost. Please search again.');

    let uploadedImagePath = null;

    if (diagState.uploadedFile) {
      console.log("BioSync: Starting image upload (existing flow)...");
      const formData = new FormData();
      formData.append('file', diagState.uploadedFile);
      try {
        const uploadRes = await fetch(`${baseUrl}/api/upload-image`, {
          method: 'POST',
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          uploadedImagePath = uploadData.file_path;
          console.log("BioSync: Image uploaded successfully:", uploadedImagePath);
        } else {
          console.error("BioSync: Image upload failed with status:", uploadRes.status);
        }
      } catch (uErr) {
        console.error("BioSync: Image upload exception:", uErr);
      }
    }

    const payload = {
      symptoms: symptoms,
      chief_complaint: visit.chief_complaint || '',
      severity: visit.severity || 'Mild',
      duration: visit.duration || '1-3 days',
      started_date: visit.started_date || '',
      vitals: visit.vitals || {},
      history: (p.medical_history || ''),
      notes: notes,
      image_path: uploadedImagePath
    };

    console.log("BioSync: Sending existing patient diagnosis request...", payload);

    const res = await fetch(`${baseUrl}/api/diagnosis/existing/${p.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(()=>({}));
      throw new Error(errData.detail || 'Diagnosis failed. Please check backend connection.');
    }
    
    const result = await res.json();
    console.log("BioSync: Diagnosis result received:", result);
    
    diagState.aiResult = result.diagnosis;
    renderExistingPatientStep();
  } catch (err) {
    console.error('BioSync: Existing diagnosis error:', err);
    showToast(t(err.message || 'An unexpected error occurred during diagnosis'), 'error');
    diagState.step = 3;
    renderExistingPatientStep();
  }
}

function existingPatientStep4() {
  const p = diagState.selectedPatient;
  const ai = diagState.aiResult;

  const conditions = ai ? (ai.possible_conditions || []).map(c => t(c)).join(', ') : t('Pending AI Diagnosis');
  const riskLevel  = ai ? (ai.risk_level || 'Low') : 'Low';
  const confidence = ai ? Math.round((ai.confidence_score || 0) * 100) : 0;
  const explanation = ai ? (ai.explanation || '') : t('Awaiting diagnostic data...');
  const tests      = ai ? (ai.recommended_tests || []).map(tt => t(tt)).join(', ') : t('Clinical observation');
  const care       = ai ? (ai.care_advice || '') : t('Follow general wellness advice');
  const referral   = ai ? (ai.referral_suggestion || '') : t('Routine follow-up');
  const badgeCls   = getRiskBadgeClass(riskLevel);

  return `
  <div style="display:flex;flex-direction:column;gap:20px;">
    <div class="patient-mini-card">
      ${getInitialsAvatarHTML(p.initials, p.avatarColor, 52)}
      <div class="patient-mini-info">
        <div class="pname">${p.name}</div>
        <div class="pmeta">${p.id} · ${p.age} ${t('yrs')} · ${t(p.gender)} · ${p.village}</div>
      </div>
      <div class="patient-mini-badges badge ${badgeCls}">${t('AI Result Ready')}</div>
    </div>

    <div class="ai-result-card">
      <div class="ai-result-header">
        <div class="ai-result-icon"><i class="ph ph-brain"></i></div>
        <div>
          <div style="font-weight:700;font-size:17px;">${t('Possible Conditions')}</div>
          <div style="font-size:13px;color:var(--gray-500);">${t('AI Prediction based on symptoms and vitals')}</div>
        </div>
        <div style="margin-left:auto;">
          <span class="badge ${badgeCls}"><i class="ph ph-warning"></i> ${t(riskLevel)} ${t('Risk')}</span>
        </div>
      </div>
      <div class="ai-result-items">
        <div class="ai-result-item">
          <i class="ph ph-virus" style="font-size:22px;color:#f59e0b;"></i>
          <div>
            <div style="font-weight:600;font-size:14px;">${conditions}</div>
            <div style="font-size:12px;color:var(--gray-400);">${t(explanation).substring(0,400)}</div>
          </div>
          <div class="confidence">${confidence}% ${t('Confidence')}</div>
        </div>
        ${ai && ai.image_finding && ai.image_finding !== 'No image provided.' ? `
        <div class="ai-result-item">
          <i class="ph ph-image" style="font-size:22px;color:#6366f1;"></i>
          <div>
            <div style="font-weight:600;font-size:14px;">${t('Image Finding')}</div>
            <div style="font-size:12px;color:var(--gray-400);">${ai.image_finding}</div>
          </div>
        </div>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div style="font-weight:700;font-size:15px;margin-bottom:14px;"><i class="ph ph-lightbulb" style="color:var(--primary);"></i> ${t('AI Recommendations & Care Advice')}</div>
        <ul style="display:flex;flex-direction:column;gap:10px;">
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-test-tube" style="color:var(--accent);font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Recommended Tests')}:</strong> ${tests}</li>
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-check-circle" style="color:var(--accent);font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Care Advice')}:</strong> ${t(care)}</li>
          <li style="display:flex;gap:10px;font-size:14px;"><i class="ph ph-warning-circle" style="color:#f59e0b;font-size:18px;flex-shrink:0;margin-top:1px;"></i> <strong style="color:var(--gray-800);">${t('Referral Suggestion')}:</strong> ${t(referral)}</li>
        </ul>
      </div>
    </div>

    <div class="flex gap-3" style="flex-wrap:wrap;">
      <button class="btn btn-ghost" onclick="diagState.step=3;renderExistingPatientStep();"><i class="ph ph-arrow-left"></i> ${t('Back')}</button>
      <button class="btn btn-primary btn-lg" onclick="console.log('Generate Report clicked'); generateAndShowReport()">
        <i class="ph ph-file-text"></i> ${t('Generate Report')}
      </button>
      <button class="btn btn-accent btn-lg" onclick="navigate('hospitals')">
        <i class="ph ph-hospital"></i> ${t('Refer to Hospital')}
      </button>
      <button class="btn btn-outline btn-lg" onclick="saveExistingPatientRecord()">
        <i class="ph ph-cloud-arrow-up"></i> ${t('Save Record')}
      </button>
    </div>
  </div>`;
}

async function saveExistingPatientRecord() {
  const ai = diagState.aiResult;
  const p = diagState.selectedPatient;
  if (!ai || !p) {
    showToast(t('No data to save'), 'error');
    return;
  }
  
  // Defensive: ensure patient_id is valid — never allow fallback to new-patient creation
  const patientId = p.id || p.patient_id;
  if (!patientId) {
    console.error('BioSync: saveExistingPatientRecord - missing patient_id', p);
    showToast(t('Patient ID missing. Cannot save record.'), 'error');
    return;
  }

  const visit = diagState.visitData || {};

  // Validation
  if (!diagState.symptomsCollected || !visit.chief_complaint) {
    showToast(t('Symptoms and chief complaint are required to save'), 'error');
    return;
  }
  
  const savePayload = {
    worker_id: window.CURRENT_WORKER?.id || 'HW-0001',
    patient_id: patientId,          // Always send existing patient_id
    patient_data: null,             // Explicitly null — no new patient creation
    diagnosis_data: ai,
    visit_data: {
      chief_complaint: visit.chief_complaint,
      symptoms: diagState.symptomsCollected,
      duration: visit.duration || '',
      severity: visit.severity || '',
      started_date: visit.started_date || '',
      vitals: visit.vitals || {},
      notes: diagState.workerNotes
    }
  };

  console.log('BioSync: Saving existing patient record', savePayload);

  try {
    const baseUrl = 'http://127.0.0.1:8000';
    const res = await fetch(`${baseUrl}/api/records/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savePayload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Failed to save record');
    }
    
    showToast(t('Saved successfully'), 'success');
    if (typeof syncBackendData === 'function') await syncBackendData();
    navigate('records');
  } catch (err) {
    console.error('Save error:', err);
    showToast(t(err.message), 'error');
  }
}

function existingPatientStep5() {
  // Not used in current flow, but kept for consistency
  return '';
}

function toggleChip(el) {
  if (!el.classList.contains('yes') && !el.classList.contains('no')) {
    el.classList.add('yes');
  } else if (el.classList.contains('yes')) {
    el.classList.remove('yes');
    el.classList.add('no');
  } else {
    el.classList.remove('no');
  }
}

function buildStepper(steps, current) {
  let html = '<div class="stepper" style="margin-bottom:28px;">';
  steps.forEach((s, i) => {
    const isCompleted = s.num < current;
    const isActive    = s.num === current;
    const cls = isCompleted ? 'completed' : isActive ? 'active' : '';
    html += `
      <div class="step ${cls}">
        <div class="step-indicator">
          <div class="step-circle">${isCompleted ? '<i class="ph ph-check"></i>' : s.num}</div>
          <div class="step-label">${s.label}</div>
        </div>
      </div>`;
    if (i < steps.length - 1) {
      html += `<div class="step-line ${isCompleted ? 'completed' : ''}"></div>`;
    }
  });
  html += '</div>';
  return html;
}

window.handleMedicalFileUpload = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  if (file.size > 10 * 1024 * 1024) {
    showToast(t('File size must be under 10MB'), 'error');
    return;
  }
  
  diagState.uploadedFile = file;
  
  if (file.type.startsWith('image/')) {
    diagState.uploadedFileUrl = URL.createObjectURL(file);
  } else {
    diagState.uploadedFileUrl = null;
  }
  
  if (diagState.flow === 'new') {
    renderNewPatientStep();
  } else if (diagState.flow === 'existing') {
    renderExistingPatientStep();
  }
};

window.removeMedicalFileUpload = function(event) {
  event.stopPropagation();
  diagState.uploadedFile = null;
  if (diagState.uploadedFileUrl) {
    URL.revokeObjectURL(diagState.uploadedFileUrl);
    diagState.uploadedFileUrl = null;
  }
  if (diagState.flow === 'new') {
    renderNewPatientStep();
  } else if (diagState.flow === 'existing') {
    renderExistingPatientStep();
  }
};

window.generateAndShowReport = function() {
  const isNew = diagState.flow === 'new';
  const rid = isNew ? (diagState.savedReport?.report_id || diagState.savedReport?.id) : null;
  
  if (rid) {
    // If we have a saved report ID, use the real download function
    if (typeof downloadReport === 'function') {
      downloadReport(rid);
      return;
    }
  }

  // Fallback to preview modal if no real report yet or downloadReport missing
  const pId = isNew ? diagState.newPatientId : diagState.selectedPatient.id;
  const pName = isNew ? (diagState.newPatientData?.name || t('New Patient')) : diagState.selectedPatient.name;
  const pAge = isNew ? (diagState.newPatientData?.age || '--') : diagState.selectedPatient.age;
  const pGender = isNew ? (diagState.newPatientData?.gender || '--') : diagState.selectedPatient.gender;
  
  const visit = diagState.visitData || {};
  const ai = diagState.aiResult || {};
  
  const cc = visit.chief_complaint || (isNew ? '' : (diagState.selectedPatient?.chief_complaint || ''));
  const symptomsList = diagState.symptomsCollected || '';
  
  const condition = (ai.possible_conditions || []).join(', ') || t('No specific condition identified');
  const confidence = ai.confidence_score ? `${Math.round(ai.confidence_score * 100)}%` : '--';
  const risk = ai.risk_level || (isNew ? t('Low') : t(diagState.selectedPatient?.risk || 'Low'));
  const tests = (ai.recommended_tests || []).join(', ') || t('Clinical observation');
  const advice = ai.care_advice || t('Follow general wellness advice');
  const referral = ai.referral_suggestion || t('Routine follow-up');
  const workerNotes = diagState.workerNotes || (isNew ? '' : (diagState.selectedPatient?.workerNote || ''));

  const vitals = visit.vitals || {};
  const vitalsStr = `Temp: ${vitals.temperature || '--'}°F, BP: ${vitals.blood_pressure || '--'}, Pulse: ${vitals.pulse || '--'} bpm, SpO2: ${vitals.spo2 || '--'}%`;

  const reportHtml = `
  <div id="report-modal" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
    <div class="card" style="width:100%;max-width:800px;max-height:90vh;overflow-y:auto;background:#fff;position:relative;" id="report-content-container">
      <button class="btn btn-ghost no-print" style="position:absolute;top:10px;right:10px;" onclick="document.getElementById('report-modal').remove()">
        <i class="ph ph-x" style="font-size:24px;"></i>
      </button>
      <div class="card-body" id="printable-report" style="padding: 32px;">
        <div style="text-align:center;margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid var(--gray-200);">
          <i class="ph ph-file-pdf" style="font-size:48px;color:var(--primary);margin-bottom:10px;"></i>
          <h2 style="font-size:20px;font-weight:700;">${t('BioSync AI Health Report')}</h2>
          <div style="font-size:13px;color:var(--gray-500);">${t('Generated on')} ${new Date().toLocaleDateString()}</div>
        </div>
        
        <div style="margin-bottom:24px;">
          <h3 style="font-size:15px;font-weight:600;margin-bottom:12px;color:var(--gray-800);border-left:3px solid var(--primary);padding-left:8px;">${t('Patient Details')}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--gray-50);padding:16px;border-radius:var(--radius-md);">
            <div><span style="color:var(--gray-500);font-size:13px;">${t('Full Name')}:</span> <span style="font-weight:600;">${pName}</span></div>
            <div><span style="color:var(--gray-500);font-size:13px;">${t('Patient ID')}:</span> <span style="font-weight:600;">${pId}</span></div>
            <div><span style="color:var(--gray-500);font-size:13px;">${t('Age/Gender')}:</span> <span style="font-weight:600;">${pAge} / ${t(pGender)}</span></div>
          </div>
        </div>
        
        <div style="margin-bottom:24px;">
          <h3 style="font-size:15px;font-weight:600;margin-bottom:12px;color:var(--gray-800);border-left:3px solid var(--primary);padding-left:8px;">${t('Current Visit Summary')}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--gray-50);padding:16px;border-radius:var(--radius-md);">
            <div style="grid-column:1/-1;"><span style="color:var(--gray-500);font-size:13px;">${t('Chief Complaint')}:</span> <span style="font-weight:600;">${cc}</span></div>
            <div style="grid-column:1/-1;"><span style="color:var(--gray-500);font-size:13px;">${t('Symptoms')}:</span> <span style="font-weight:600;">${symptomsList}</span></div>
            <div style="grid-column:1/-1;"><span style="color:var(--gray-500);font-size:13px;">${t('Vitals')}:</span> <span style="font-weight:600;">${vitalsStr}</span></div>
          </div>
        </div>
        
        <div style="margin-bottom:24px;">
          <h3 style="font-size:15px;font-weight:600;margin-bottom:12px;color:var(--gray-800);border-left:3px solid var(--primary);padding-left:8px;">${t('AI Result & Risk Level')}</h3>
          <div style="background:var(--accent-light);padding:16px;border-radius:var(--radius-md);">
            <div style="margin-bottom:8px;">
              <span style="color:var(--accent-dark);font-weight:700;">${t('Current AI Result')}:</span>
              <span style="font-weight:600;">${condition}</span>
            </div>
            <div style="margin-bottom:8px;">
              <span style="color:var(--accent-dark);font-weight:700;">${t('Confidence Score')}:</span>
              <span style="font-weight:600;">${confidence}</span>
            </div>
            <div style="margin-bottom:8px;">
              <span style="color:var(--accent-dark);font-weight:700;">${t('Risk Level')}:</span>
              <span class="badge ${getRiskBadgeClass(risk)}" style="background:#fff;">${t(risk)}</span>
            </div>
          </div>
        </div>
        
        <div style="margin-bottom:24px;">
          <h3 style="font-size:15px;font-weight:600;margin-bottom:12px;color:var(--gray-800);border-left:3px solid var(--primary);padding-left:8px;">${t('Recommendations')}</h3>
          <div style="background:var(--gray-50);padding:16px;border-radius:var(--radius-md);font-size:14px;">
            <div style="margin-bottom:8px;"><strong>${t('Recommended Tests')}:</strong> ${tests}</div>
            <div style="margin-bottom:8px;"><strong>${t('Care Advice')}:</strong> ${advice}</div>
            <div style="margin-bottom:8px;"><strong>${t('Referral Suggestion')}:</strong> ${referral}</div>
            <div style="margin-top:12px;border-top:1px dashed #ccc;padding-top:12px;"><strong>${t('Healthcare Worker Notes')}:</strong> ${workerNotes}</div>
          </div>
        </div>

        <div class="trust-banner" style="margin-bottom:20px;">
          <i class="ph ph-info trust-icon"></i>
          <span><strong>${t('Disclaimer:')}</strong> ${t('This report is generated by AI and is not a substitute for professional medical advice, diagnosis, or treatment.')}</span>
        </div>
        
        <div class="flex gap-3 no-print" style="justify-content:center;margin-top:24px;">
          <button class="btn btn-ghost" onclick="document.getElementById('report-modal').remove()"><i class="ph ph-x"></i> ${t('Close')}</button>
          <div style="display:flex;gap:12px;">
            <button class="btn btn-outline" onclick="downloadDiagnosisJSON('${pId}')">
              <i class="ph ph-code"></i> ${t('Export JSON')}
            </button>
            <button class="btn btn-primary btn-lg" onclick="downloadDiagnosisReport('${pId}')">
              <i class="ph ph-download-simple"></i> ${t('Download Report')}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  
  document.body.insertAdjacentHTML('beforeend', reportHtml);
};

window.downloadDiagnosisJSON = function(patientId) {
  const r = diagState.savedReport || {};
  if (!r.report_id) return;
  
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(r, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `BioSync_Diagnosis_${r.report_id}.json`);
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
  showToast('Diagnosis exported as JSON', 'success');
};

window.downloadDiagnosisReport = function(patientId) {
  const isNew = diagState.flow === 'new';
  const ai    = diagState.aiResult || {};

  const pId     = patientId || (isNew ? diagState.newPatientId : diagState.selectedPatient?.id) || 'PT-0000';
  const pd      = isNew ? (diagState.newPatientData || {}) : (diagState.selectedPatient || {});
  const pName   = pd.name || PATIENTS.find(x => x.id === pId)?.name || 'Unknown Patient';
  const pAge    = pd.age  || PATIENTS.find(x => x.id === pId)?.age || '--';
  const pGender = pd.gender || PATIENTS.find(x => x.id === pId)?.gender || '--';
  const pVillage = pd.village || PATIENTS.find(x => x.id === pId)?.village || '--';
  const pPhone  = pd.phone || PATIENTS.find(x => x.id === pId)?.phone || '--';
  const pBG     = pd.bloodGroup || PATIENTS.find(x => x.id === pId)?.bloodGroup || 'Not known';

  const symptoms   = diagState.symptomsCollected || (PATIENTS.find(x => x.id === pId)?.symptoms || []).join(', ');
  const workerNote = diagState.workerNotes || PATIENTS.find(x => x.id === pId)?.workerNote || '';
  const visit      = diagState.visitData || {};
  const cc         = visit.chief_complaint || '';
  const severity   = visit.severity || '';
  const duration   = visit.duration || '';

  const conditions   = ai.possible_conditions ? ai.possible_conditions.join(', ') : (PATIENTS.find(x => x.id === pId)?.diagnosis || 'Pending Diagnosis');
  const riskLevel    = ai.risk_level || 'Moderate';
  const confidence   = ai.confidence_score ? Math.round(ai.confidence_score * 100) + '%' : '--';
  const tests        = ai.recommended_tests ? ai.recommended_tests.join(', ') : '';
  const care         = ai.care_advice || '';
  const referral     = ai.referral_suggestion || '';
  const explanation  = ai.explanation || '';

  const rl = riskLevel.toLowerCase();
  const riskColor = rl.includes('critical') || rl.includes('high') ? '#ef4444' : rl.includes('low') ? '#22c55e' : '#f59e0b';
  const today    = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const datetime = new Date().toLocaleString('en-IN');
  const safeName = pName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
  const fileName = `BioSync_Report_${pId}_${safeName}.html`;
  const symptomArr = symptoms ? symptoms.split(',').map(s => s.trim()).filter(Boolean) : [];

  const html = `<!DOCTYPE html>
<html lang="${currentLang}">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>BioSync Report – ${pName}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#f8fafc;color:#1e293b}
    .page{max-width:800px;margin:0 auto;background:#fff;padding:40px 48px;min-height:100vh}
    .header{display:flex;align-items:center;gap:16px;padding-bottom:24px;border-bottom:3px solid #6366f1;margin-bottom:32px}
    .logo{width:48px;height:48px;background:linear-gradient(135deg,#6366f1,#8b5cf6);border-radius:12px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:800;flex-shrink:0}
    .header-text h1{font-size:22px;font-weight:800;color:#6366f1}
    .header-text p{font-size:12px;color:#64748b;margin-top:2px}
    .header-right{margin-left:auto;text-align:right;font-size:12px;color:#64748b}
    .risk-badge{display:inline-block;padding:4px 14px;border-radius:999px;font-size:12px;font-weight:700;color:#fff;background:${riskColor};margin-top:4px}
    .section{margin-bottom:28px}
    .section-title{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#6366f1;border-left:4px solid #6366f1;padding-left:10px;margin-bottom:14px}
    .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .field{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px}
    .field-label{font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;margin-bottom:3px}
    .field-value{font-size:14px;font-weight:600;color:#1e293b}
    .symptoms-list{display:flex;flex-wrap:wrap;gap:8px}
    .symptom-tag{background:#ede9fe;color:#5b21b6;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600}
    .diagnosis-box{background:linear-gradient(135deg,#ede9fe,#ddd6fe);border:1px solid #c4b5fd;border-radius:12px;padding:18px 20px;margin-bottom:16px}
    .diagnosis-condition{font-size:18px;font-weight:800;color:#4c1d95;margin-bottom:6px}
    .diagnosis-meta{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:#5b21b6;font-weight:600}
    .advice-row{padding:10px 0;border-bottom:1px solid #f1f5f9;font-size:13px;color:#334155;display:flex;gap:8px}
    .advice-row:last-child{border-bottom:none}
    .dot{width:8px;height:8px;border-radius:50%;background:#6366f1;flex-shrink:0;margin-top:4px}
    .disclaimer{margin-top:32px;padding:14px 18px;background:#fef3c7;border:1px solid #fbbf24;border-radius:8px;font-size:12px;color:#92400e}
    .footer{margin-top:32px;padding-top:20px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:11px;color:#94a3b8}
    @media print{body{background:#fff}.page{padding:20px 24px}}
  </style>
</head>
<body><div class="page">

  <div class="header">
    <div class="logo">B</div>
    <div class="header-text">
      <h1>${t('BioSync AI Health Report')}</h1>
      <p>${t('AI-Assisted Preliminary Diagnosis — For Healthcare Worker Use Only')}</p>
    </div>
    <div class="header-right">
      <div><strong>${t('Patient ID')}:</strong> ${pId}</div>
      <div>${t('Generated')}: ${today}</div>
      <div class="risk-badge">${t(riskLevel)} ${t('Risk')}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">${t('Patient Information')}</div>
    <div class="grid-2">
      <div class="field"><div class="field-label">${t('Full Name')}</div><div class="field-value">${pName}</div></div>
      <div class="field"><div class="field-label">${t('Patient ID')}</div><div class="field-value">${pId}</div></div>
      <div class="field"><div class="field-label">${t('Age / Gender')}</div><div class="field-value">${pAge} ${t('yrs')} / ${t(pGender)}</div></div>
      <div class="field"><div class="field-label">${t('Village / Location')}</div><div class="field-value">${pVillage}</div></div>
      <div class="field"><div class="field-label">${t('Phone')}</div><div class="field-value">${pPhone}</div></div>
      <div class="field"><div class="field-label">${t('Blood Group')}</div><div class="field-value">${pBG}</div></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">${t('Visit Details')}</div>
    <div class="grid-2">
      ${cc ? `<div class="field" style="grid-column:1/-1"><div class="field-label">${t('Chief Complaint')}</div><div class="field-value">${cc}</div></div>` : ''}
      ${severity ? `<div class="field"><div class="field-label">${t('Severity')}</div><div class="field-value">${t(severity)}</div></div>` : ''}
      ${duration ? `<div class="field"><div class="field-label">${t('Duration')}</div><div class="field-value">${t(duration)}</div></div>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title">${t('Reported Symptoms')}</div>
    <div class="symptoms-list">
      ${symptomArr.map(s => `<span class="symptom-tag">${t(s)}</span>`).join('') || `<span style="color:#94a3b8;font-size:13px;">${t('No symptoms recorded')}</span>`}
    </div>
  </div>

  <div class="section">
    <div class="section-title">${t('AI Diagnosis Result')}</div>
    <div class="diagnosis-box">
      <div class="diagnosis-condition">${t(conditions)}</div>
      ${explanation ? `<div style="font-size:13px;color:#5b21b6;margin-top:6px;line-height:1.5">${t(explanation.substring(0,300))}</div>` : ''}
      <div class="diagnosis-meta">
        <span>${t('Risk')}: <strong>${t(riskLevel)}</strong></span>
        <span>${t('Confidence')}: <strong>${confidence}</strong></span>
        <span>${t('Date')}: <strong>${today}</strong></span>
      </div>
    </div>
    ${tests || care || referral ? `
    <div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden">
      ${tests    ? `<div class="advice-row"><div class="dot"></div><div><strong>${t('Recommended Tests')}:</strong> ${t(tests)}</div></div>` : ''}
      ${care     ? `<div class="advice-row"><div class="dot"></div><div><strong>${t('Care Advice')}:</strong> ${t(care)}</div></div>` : ''}
      ${referral ? `<div class="advice-row"><div class="dot"></div><div><strong>${t('Referral')}:</strong> ${t(referral)}</div></div>` : ''}
    </div>` : ''}
  </div>

  ${workerNote ? `
  <div class="section">
    <div class="section-title">${t('Healthcare Worker Notes')}</div>
    <div class="field"><div class="field-value" style="font-weight:400;line-height:1.6">${workerNote}</div></div>
  </div>` : ''}

  <div class="disclaimer">
    ⚠️ <strong>${t('Disclaimer')}:</strong> ${t('This report is generated by AI and is not a substitute for professional medical advice, diagnosis, or treatment.')}
  </div>

  <div class="footer">
    <span>${t('BioSync AI Healthcare Platform')} | ${(typeof CURRENT_WORKER !== 'undefined' && CURRENT_WORKER) ? CURRENT_WORKER.clinic : ''}</span>
    <span>${t('Generated by')} ${(typeof CURRENT_WORKER !== 'undefined' && CURRENT_WORKER) ? CURRENT_WORKER.name : t('Healthcare Worker')} | ${datetime}</span>
  </div>

</div></body></html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  const modal = document.getElementById('report-modal');
  if (modal) modal.remove();

  showToast(`✅ ${fileName} downloaded`, 'success');
};
