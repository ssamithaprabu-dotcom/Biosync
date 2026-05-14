function renderHomePage(container) {
  const w = CURRENT_WORKER || {};
  const hour = new Date().getHours();
  let greeting = t('Morning');
  if (hour >= 12 && hour < 17) greeting = t('Afternoon');
  if (hour >= 17) greeting = t('Evening');

  container.innerHTML = `
  <div class="page-inner">
    <!-- Welcome Banner -->
    <div class="welcome-card">
      <div class="welcome-icon">
        <i class="ph ph-${hour >= 6 && hour < 18 ? 'sun' : 'moon-stars'}"></i>
      </div>
      <div class="welcome-text" style="flex:1;">
        <div class="wt">${t('Good')} ${greeting}, ${w.name || 'Healthcare Worker'}! ✨</div>
        <div class="ws">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${w.clinic || 'Community Health Centre'}</div>
      </div>
      <span class="badge badge-blue" style="font-weight:700;padding:6px 12px;border-radius:var(--radius-md);">${w.id || 'HW-0000'}</span>
    </div>

    <!-- Hero Section -->
    <div class="hero-section">
      <div class="hero-content">
        <div class="hero-chip">
          <i class="ph ph-shield-check"></i> ${t('Trusted by 500+ PHCs across India')}
        </div>
        <h1 class="hero-title">${t('BioSync AI Health')}</h1>
        <div class="hero-subtitle">${t('AI Healthcare Assistant for Rural India')}</div>
        <p class="hero-text">
          ${t('Preliminary diagnosis using symptoms, medical images, and patient history for resource-constrained settings. Empowering healthcare workers with AI-powered decision support.')}
        </p>
        <div class="hero-bullets">
          <div class="hero-bullet"><i class="ph ph-check-circle"></i> ${t('Analyze symptoms using AI')}</div>
          <div class="hero-bullet"><i class="ph ph-check-circle"></i> ${t('Upload X-ray, skin & lab images')}</div>
          <div class="hero-bullet"><i class="ph ph-check-circle"></i> ${t('Low / Medium / High risk prediction')}</div>
          <div class="hero-bullet"><i class="ph ph-check-circle"></i> ${t('Refer patients to nearby hospitals')}</div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-white btn-lg" onclick="navigate('diagnosis')">
            <i class="ph ph-plus-circle"></i> ${t('Start Diagnosis')}
          </button>
          <button class="btn btn-outline-white btn-lg" onclick="navigate('records')">
            <i class="ph ph-files"></i> ${t('View Records')}
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid-4" style="margin-bottom:32px;">
      <div class="stat-card">
        <div class="stat-icon stat-icon-blue"><i class="ph ph-users"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.length}</div>
          <div class="stat-label">${t('Total Patients')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('Active')}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stat-icon-green"><i class="ph ph-stethoscope"></i></div>
        <div>
          <div class="stat-value">${RECORDS.length}</div>
          <div class="stat-label">${t('Diagnoses Done')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('Total')}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stat-icon-orange"><i class="ph ph-arrow-clockwise"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.filter(p=>p.status==='referred').length || 0}</div>
          <div class="stat-label">${t('Referrals Made')}</div>
          <div class="stat-trend up"><i class="ph ph-trend-up"></i> ${t('Updated')}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stat-icon-red"><i class="ph ph-warning-circle"></i></div>
        <div>
          <div class="stat-value">${PATIENTS.filter(p=>p.risk==='high' || p.risk==='critical').length || 0}</div>
          <div class="stat-label">${t('High-Risk Cases')}</div>
          <div class="stat-trend ${PATIENTS.filter(p=>p.risk==='high' || p.risk==='critical').length > 0 ? 'up' : 'down'}">
            <i class="ph ph-info"></i> ${t('Requires review')}
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Patients Table Section (Full Width) -->
    <div style="margin-bottom:32px;">
      <div class="flex justify-between items-center" style="margin-bottom:16px;">
        <h3 style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--gray-900);">${t('Recent Patients')}</h3>
        <button class="btn btn-ghost btn-sm" onclick="navigate('records')">${t('View All')} <i class="ph ph-caret-right"></i></button>
      </div>
      <div class="card">
        <div class="records-table-wrap" style="max-height:450px;overflow-y:auto;">
          <table class="records-table">
            <thead>
              <tr>
                <th>${t('Patient')}</th>
                <th>${t('Village')}</th>
                <th>${t('Last Visit')}</th>
                <th>${t('Diagnosis')}</th>
                <th>${t('Risk')}</th>
              </tr>
            </thead>
            <tbody>
              ${renderRecentPatientsRows()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>`;
}

function renderRecentPatientsRows() {
  const recent = PATIENTS.slice(0, 5);
  if (recent.length === 0) {
    return `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--gray-400);font-style:italic;">${t('No recent patients yet.')}</td></tr>`;
  }
  return recent.map(p => `
    <tr style="cursor:pointer;" onclick="navigate('records')">
      <td>
        <div class="patient-cell">
          <div class="patient-avatar" style="background:var(--gray-100);color:var(--primary);">${p.name ? p.name[0] : '?'}</div>
          <div>
            <div style="font-weight:600;font-size:13px;">${p.name || 'Unknown'}</div>
            <div style="font-size:11px;color:var(--gray-400);">${p.id || ''}</div>
          </div>
        </div>
      </td>
      <td style="font-size:13px;color:var(--gray-600);">${p.village || '—'}</td>
      <td style="font-size:12px;color:var(--gray-500);">${p.lastVisit || '—'}</td>
      <td style="font-size:13px;font-weight:500;">${p.diagnosis || '—'}</td>
      <td>${getRiskBadgeHTML(p.risk)}</td>
    </tr>
  `).join('');
}
