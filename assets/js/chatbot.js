(function () {
  // 1. ചാറ്റ്ബോട്ടിന്റെ ഡിസൈൻ (CSS)
  const style = document.createElement('style');
  style.textContent = `
    #aja-chat-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      background: linear-gradient(135deg, #e0b26c, #c49144);
      color: #1c1208;
      border: none;
      border-radius: 50px;
      padding: 12px 20px;
      font-weight: 700;
      font-size: 0.92rem;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: transform 0.2s ease, background 0.2s ease;
    }
    #aja-chat-btn:hover {
      transform: translateY(-2px);
      background: linear-gradient(135deg, #ffd48a, #e0b26c);
    }
    #aja-chat-box {
      position: fixed;
      bottom: 84px;
      right: 24px;
      width: 340px;
      max-width: calc(100vw - 32px);
      height: 450px;
      max-height: calc(100vh - 120px);
      background: #1d130a;
      border: 1px solid rgba(224, 178, 108, 0.35);
      border-radius: 14px;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.7);
      display: none;
      flex-direction: column;
      overflow: hidden;
      z-index: 9999;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #aja-chat-box.open {
      display: flex;
    }
    .aja-chat-header {
      background: #2a1d0f;
      border-bottom: 1px solid rgba(224, 178, 108, 0.25);
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #ffd48a;
    }
    .aja-chat-header h4 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 700;
    }
    .aja-chat-header small {
      color: #c8b293;
      font-size: 0.75rem;
      display: block;
    }
    #aja-chat-close {
      background: none;
      border: none;
      color: #f6e8d2;
      font-size: 1.2rem;
      cursor: pointer;
      line-height: 1;
    }
    #aja-chat-messages {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .aja-msg {
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 0.86rem;
      line-height: 1.45;
      max-width: 86%;
      word-wrap: break-word;
    }
    .aja-msg.bot {
      background: #2a1d0f;
      color: #f6e8d2;
      border: 1px solid rgba(224, 178, 108, 0.18);
      align-self: flex-start;
    }
    .aja-msg.user {
      background: #e0b26c;
      color: #1c1208;
      font-weight: 500;
      align-self: flex-end;
    }
    .aja-quick-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 14px 10px;
    }
    .aja-quick-btn {
      background: #120c06;
      color: #ffd48a;
      border: 1px solid rgba(224, 178, 108, 0.3);
      border-radius: 20px;
      padding: 4px 10px;
      font-size: 0.75rem;
      cursor: pointer;
    }
    .aja-quick-btn:hover {
      background: #2a1d0f;
    }
    .aja-chat-input {
      display: flex;
      border-top: 1px solid rgba(224, 178, 108, 0.2);
      background: #120c06;
      padding: 8px;
      gap: 6px;
    }
    #aja-input {
      flex: 1;
      background: #1d130a;
      border: 1px solid rgba(224, 178, 108, 0.25);
      border-radius: 8px;
      padding: 8px 10px;
      color: #f6e8d2;
      font-size: 0.86rem;
      outline: none;
    }
    #aja-input::placeholder {
      color: #9e8a6e;
    }
    #aja-send {
      background: #e0b26c;
      color: #1c1208;
      border: none;
      border-radius: 8px;
      padding: 0 14px;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // 2. ചാറ്റ്ബോട്ടിന്റെ HTML
  const container = document.createElement('div');
  container.innerHTML = `
    <button id="aja-chat-btn" type="button" aria-label="Open Assistant">
      <span>💬</span> Ask AJA Assistant
    </button>

    <div id="aja-chat-box">
      <div class="aja-chat-header">
        <div>
          <h4>AJA Assistant</h4>
          <small>Corrugated Packaging Help</small>
        </div>
        <button id="aja-chat-close" type="button">&times;</button>
      </div>

      <div id="aja-chat-messages">
        <div class="aja-msg bot">
          Hi! Welcome to <b>AJA Containers Private Limited</b>. Ask me anything about our 3-Ply, 5-Ply, 7-Ply boxes, stretch film, location, or how to contact us.
        </div>
      </div>

      <div class="aja-quick-btns">
        <button class="aja-quick-btn" data-q="What products do you offer?">Products</button>
        <button class="aja-quick-btn" data-q="What is your contact number?">Contact</button>
        <button class="aja-quick-btn" data-q="Where is your location?">Location</button>
        <button class="aja-quick-btn" data-q="Do you make 5-ply and 7-ply boxes?">Ply Options</button>
      </div>

      <form class="aja-chat-input" id="aja-chat-form">
        <input type="text" id="aja-input" placeholder="Type your question..." autocomplete="off" />
        <button type="submit" id="aja-send">Send</button>
      </form>
    </div>
  `;
  document.body.appendChild(container);

  const btn = document.getElementById('aja-chat-btn');
  const box = document.getElementById('aja-chat-box');
  const closeBtn = document.getElementById('aja-chat-close');
  const form = document.getElementById('aja-chat-form');
  const input = document.getElementById('aja-input');
  const messages = document.getElementById('aja-chat-messages');

  // 3. മറുപടികൾ (Knowledge Base)
  function getReply(text) {
    const q = text.toLowerCase();

    if (/\b(hi|hello|hey)\b/.test(q)) {
      return 'Hello! How can I help you with corrugated packaging or industrial stretch film today?';
    }
    if (q.includes('product') || q.includes('offer') || q.includes('make') || q.includes('sell')) {
      return 'We specialize in <b>Corrugated Packaging Solutions</b> (3-Ply, 5-Ply & 7-Ply cartons, die-cut boxes, export/pharma/FMCG cartons) and <b>Industrial Plastic Stretch & Luggage Wrap Film</b>.';
    }
    if (q.includes('ply') || q.includes('3-ply') || q.includes('5-ply') || q.includes('7-ply') || q.includes('flute') || q.includes('gsm')) {
      return 'We offer <b>3-Ply, 5-Ply, and 7-Ply</b> corrugated cartons with custom GSM and flute options (like B-flute) engineered for stacking strength. Try our interactive 3D box viewer on the Home page to inspect the layers!';
    }
    if (q.includes('film') || q.includes('stretch') || q.includes('wrap') || q.includes('plastic')) {
      return 'Our allied division supplies high-cling <b>Industrial Plastic Stretch Film</b> and luggage wrap rolls for pallet stability and secure bundling.';
    }
    if (q.includes('price') || q.includes('cost') || q.includes('quote') || q.includes('rate') || q.includes('order')) {
      return 'Pricing depends on box dimensions, GSM, ply count, and order quantity. For a quick quote, email <b>ajapackingcontainers@gmail.com</b> or WhatsApp us at <b>+91 75590 73272</b> / <b>+91 70127 79790</b>.';
    }
    if (q.includes('contact') || q.includes('phone') || q.includes('number') || q.includes('whatsapp') || q.includes('call') || q.includes('email')) {
      return 'You can reach us on:<br>• WhatsApp/Phone: <b>+91 75590 73272</b> / <b>+91 70127 79790</b><br>• Email: <b>ajapackingcontainers@gmail.com</b>';
    }
    if (q.includes('location') || q.includes('address') || q.includes('where') || q.includes('map')) {
      return 'Our facility is located at:<br><b>Plot No. 70 S5, Plastic Park, Tamot, Raisen, Madhya Pradesh, India.</b>';
    }
    if (q.includes('director') || q.includes('owner') || q.includes('founder') || q.includes('who')) {
      return '<b>AJA Containers Private Limited</b> is led by Directors & Co-Owners <b>Dr. Arun G Krishna</b> and <b>Dr. Alan Francis</b>.';
    }
    if (q.includes('delivery') || q.includes('time') || q.includes('dispatch')) {
      return 'We focus on <b>Quality Manufacturing</b> and <b>Reliable, On-Time Delivery</b>. Reach out via WhatsApp for current dispatch timelines.';
    }

    return 'Thanks for asking! For specific custom requirements or orders, please reach out to our team directly:<br>• <b>+91 75590 73272</b> / <b>+91 70127 79790</b><br>• <b>ajapackingcontainers@gmail.com</b>';
  }

  function addMessage(html, sender) {
    const div = document.createElement('div');
    div.className = `aja-msg ${sender}`;
    if (sender === 'user') div.textContent = html;
    else div.innerHTML = html;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function handleQuestion(q) {
    if (!q.trim()) return;
    addMessage(q, 'user');
    setTimeout(() => addMessage(getReply(q), 'bot'), 280);
  }

  btn.addEventListener('click', () => box.classList.toggle('open'));
  closeBtn.addEventListener('click', () => box.classList.remove('open'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    handleQuestion(q);
  });

  document.querySelectorAll('.aja-quick-btn').forEach((qb) => {
    qb.addEventListener('click', () => handleQuestion(qb.dataset.q));
  });
})();