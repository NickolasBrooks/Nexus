// ============================================================
// GOOGLE SHEETS SETUP
//
// 1. Open Google Sheets and create a new spreadsheet.
//    Add a header row: Timestamp | First Name | Last Name |
//    Email | Phone | Business | Industry | Challenge
//
// 2. Go to Extensions > Apps Script and paste this code:
//
//    function doPost(e) {
//      var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
//      var data  = JSON.parse(e.postData.contents);
//      sheet.appendRow([
//        new Date(),
//        data.firstName, data.lastName,
//        data.email,     data.phone,
//        data.business,  data.industry,
//        data.painPoint
//      ]);
//      return ContentService
//        .createTextOutput(JSON.stringify({ result: 'ok' }))
//        .setMimeType(ContentService.MimeType.JSON);
//    }
//
// 3. Click Deploy > New deployment > Web app.
//    Set "Execute as" = Me, "Who has access" = Anyone. Click Deploy.
//
// 4. Copy the web app URL and paste it below.
// ============================================================
const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyaT4NUzkFkTTEmJaTaAO3TmbIXCa1uiX6CEC5bJr_t8MC-R3gvCIz2dLfOEMQDN1Nj/exec';

// ============================================================
// Navbar scroll effect
// ============================================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ============================================================
// Mobile menu
// ============================================================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

mobileMenu.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
  });
});

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
  }
});

// ============================================================
// Intersection Observer — fade-in animations
// ============================================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.card, .step, .pricing-card, .fade-in').forEach(el => {
  observer.observe(el);
});

// ============================================================
// Contact Form — Google Sheets submission
// ============================================================
const form       = document.getElementById('contactForm');
const submitBtn  = document.getElementById('submitBtn');
const btnText    = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');
const formSuccess = document.getElementById('formSuccess');

const requiredFields = ['firstName', 'lastName', 'email', 'business', 'industry', 'painPoint'];

function clearErrors() {
  form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  form.querySelectorAll('.form-error-msg').forEach(el => el.remove());
  const globalErr = form.querySelector('.form-global-error');
  if (globalErr) globalErr.remove();
}

function showFieldError(id, msg) {
  const field = document.getElementById(id);
  field.classList.add('error');
  const err = document.createElement('span');
  err.className = 'form-error-msg';
  err.textContent = msg;
  field.parentElement.appendChild(err);
}

function validateForm(data) {
  let valid = true;
  if (!data.firstName.trim()) { showFieldError('firstName', 'Required'); valid = false; }
  if (!data.lastName.trim())  { showFieldError('lastName',  'Required'); valid = false; }
  if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    showFieldError('email', 'Enter a valid email address'); valid = false;
  }
  if (!data.business.trim())  { showFieldError('business',  'Required'); valid = false; }
  if (!data.industry)         { showFieldError('industry',  'Please select an industry'); valid = false; }
  if (!data.painPoint.trim()) { showFieldError('painPoint', 'Required'); valid = false; }
  return valid;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const data = {
    firstName: form.firstName.value,
    lastName:  form.lastName.value,
    email:     form.email.value,
    phone:     form.phone.value,
    business:  form.business.value,
    industry:  form.industry.value,
    painPoint: form.painPoint.value,
  };

  if (!validateForm(data)) return;

  submitBtn.disabled = true;
  btnText.hidden     = true;
  btnLoading.hidden  = false;

  // If endpoint not configured, show a helpful notice instead of failing silently
  if (SHEET_ENDPOINT === 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
    await new Promise(r => setTimeout(r, 600));
    submitBtn.disabled = false;
    btnText.hidden     = false;
    btnLoading.hidden  = true;
    const notice = document.createElement('p');
    notice.className = 'form-global-error';
    notice.textContent = 'Form endpoint not configured yet. See the comment at the top of script.js for setup instructions.';
    form.prepend(notice);
    return;
  }

  try {
    const res = await fetch(SHEET_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    btnLoading.hidden  = true;
    btnText.hidden     = false;
    btnText.textContent = 'Sent ✓';
    submitBtn.style.background = '#16a34a';
    await new Promise(r => setTimeout(r, 600));
    form.hidden        = true;
    formSuccess.hidden = false;
  } catch {
    submitBtn.disabled = false;
    btnText.hidden     = false;
    btnLoading.hidden  = true;

    const errEl = document.createElement('p');
    errEl.className = 'form-global-error';
    errEl.textContent = 'Something went wrong. Please try again or email us directly.';
    form.prepend(errEl);
  }
});

// Clear error on input
form.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => {
    el.classList.remove('error');
    const msg = el.parentElement.querySelector('.form-error-msg');
    if (msg) msg.remove();
  });
});
