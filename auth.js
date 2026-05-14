// ─── Auth Logic ───

function switchAuthTab(tab) {
  const loginForm  = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabLogin   = document.getElementById('tab-login');
  const tabSignup  = document.getElementById('tab-signup');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
  } else {
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    
    fetch('http://127.0.0.1:8000/api/auth/next-worker-id')
      .then(res => res.json())
      .then(data => {
        document.getElementById('s-hwid').value = data.worker_id;
      })
      .catch(() => {
        document.getElementById('s-hwid').value = 'HW-0001';
      });
  }
}

function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon  = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'ph ph-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'ph ph-eye';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const loginId = document.getElementById('login-id').value.trim();
  const pass = document.getElementById('login-pass').value;
  
  try {
    const res = await fetch('http://127.0.0.1:8000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginId, password: pass })
    });
    
    if (!res.ok) {
      const err = await res.json();
      alert(t(err.detail) || t('Login failed'));
      return;
    }
    
    const data = await res.json();
    
    const currentWorker = {
      name: data.name,
      id: data.worker_id,
      email: data.email,
      phone: data.phone,
      clinic: data.clinic,
      district: data.district,
      state: data.state,
      role: data.role || 'Healthcare Worker',
      joinedDate: new Date().toISOString().split('T')[0],
      lastActive: new Date().toISOString().split('T')[0]
    };
    localStorage.setItem('biosync_worker', JSON.stringify(currentWorker));
    
    window.location.href = 'app.html';
  } catch(err) {
    alert(t('Server error:') + ' ' + err.message);
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const fullName = document.getElementById('s-name').value.trim();
  const email = document.getElementById('s-email').value.trim();
  const pass = document.getElementById('s-pass').value;
  const confirmPass = document.getElementById('s-confirm').value;
  const phone = document.getElementById('s-phone').value.trim();
  const clinic = document.getElementById('s-clinic').value.trim();
  const district = document.getElementById('s-district').value.trim();
  const state = document.getElementById('s-state').value.trim();
  
  if (pass !== confirmPass) {
    alert(t('Password and Confirm Password must match.'));
    return;
  }
  
  try {
    const res = await fetch('http://127.0.0.1:8000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name: fullName, 
        email: email, 
        password: pass,
        phone: phone,
        clinic: clinic,
        district: district,
        state: state
      })
    });
    
    if (!res.ok) {
      const err = await res.json();
      alert(t(err.detail) || t('Registration failed'));
      return;
    }
    
    alert(t('Registration successful. Please login.'));
    e.target.reset();
    switchAuthTab('login');
  } catch(err) {
    alert(t('Server error:') + ' ' + err.message);
  }
}
