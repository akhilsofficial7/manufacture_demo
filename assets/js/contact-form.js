const inquiryForm = document.getElementById('inquiryForm');
const inquiryBtn = document.getElementById('inquirySubmitBtn');
const inquiryStatus = document.getElementById('inquiryStatus');
const COOLDOWN_MS = 60 * 1000;
const COOLDOWN_KEY = 'aja_last_inquiry_ts';

function setStatus(msg, type = 'muted') {
  const map = {
    muted: 'small text-muted',
    success: 'small text-success fw-semibold',
    error: 'small text-danger fw-semibold'
  };
  inquiryStatus.className = map[type] || map.muted;
  inquiryStatus.textContent = msg;
}

function isValidEmail(email) {
  const clean = email.trim().toLowerCase();
  const blocked = ['gmial.com', 'gamil.com', 'gnail.com', 'tempmail.com', 'mailinator.com', '10minutemail.com'];
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(clean)) return false;
  return !blocked.includes(clean.split('@')[1]);
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  if (digits.length === 12 && digits.startsWith('91')) return /^91[6-9]\d{9}$/.test(digits);
  return digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
}

inquiryForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (document.getElementById('honeyField').value.trim() !== '' ||
      document.getElementById('companyWebsite').value.trim() !== '') {
    setStatus('Submission blocked.', 'error');
    return;
  }

  const lastTs = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
  const remaining = COOLDOWN_MS - (Date.now() - lastTs);
  if (remaining > 0) {
    setStatus(`Please wait ${Math.ceil(remaining / 1000)}s before sending another inquiry.`, 'error');
    return;
  }

  const name = document.getElementById('senderName').value.trim();
  const email = document.getElementById('senderEmail').value.trim();
  const phone = document.getElementById('senderPhone').value.trim();
  const subject = document.getElementById('inquirySubject').value.trim() || 'New Inquiry — AJA Containers';
  const message = document.getElementById('inquiryMessage').value.trim();

  if (name.length < 2) {
    setStatus('Please enter your full name.', 'error');
    return;
  }
  if (!isValidEmail(email)) {
    setStatus('Please enter a valid email address.', 'error');
    return;
  }
  if (!isValidPhone(phone)) {
    setStatus('Please enter a valid 10-digit or country-code phone/WhatsApp number.', 'error');
    return;
  }
  if (message.length < 10) {
    setStatus('Please enter at least 10 characters in your inquiry details.', 'error');
    return;
  }

  const turnstileToken = inquiryForm.querySelector('[name="cf-turnstile-response"]')?.value || '';
  if (!turnstileToken) {
    setStatus('Please complete the security check before sending.', 'error');
    return;
  }

  const payload = {
    name,
    email,
    phone,
    _subject: subject,
    message,
    _template: 'table',
    _captcha: 'true',
    'cf-turnstile-response': turnstileToken
  };

  inquiryBtn.disabled = true;
  inquiryBtn.textContent = 'Sending...';
  setStatus('');

  try {
    const res = await fetch('https://formsubmit.co/ajax/ajapackingcontainers@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok && (data.success === 'true' || data.success === true)) {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      setStatus('Thank you! Your inquiry has been sent. We will contact you soon.', 'success');
      inquiryForm.reset();
    } else {
      throw new Error(data.message || 'Submission failed');
    }
  } catch (err) {
    setStatus('Could not send your inquiry. Please email ajapackingcontainers@gmail.com or WhatsApp us.', 'error');
  } finally {
    // Tokens are single-use, so request a fresh one for the next attempt
    window.turnstile?.reset();
    inquiryBtn.disabled = false;
    inquiryBtn.textContent = 'Send Message';
  }
});

// Prefill the subject when arriving from a product's "Email Inquiry" link
const product = new URLSearchParams(window.location.search).get('product');
if (product) {
  document.getElementById('inquirySubject').value = `${product} Inquiry`;
}
