/**
 * PORTFOLIO ASSISTANT CLIENT CONTROLLER
 * Connects strictly to server-side /api/chat. Never fakes AI responses when unconfigured.
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', initPortfolioChatbot);

  function initPortfolioChatbot() {
    const toggleBtn = document.getElementById('chatbotToggleBtn');
    const drawer = document.getElementById('chatbotDrawer');
    const closeBtn = document.getElementById('chatbotCloseBtn');
    const messagesEl = document.getElementById('chatbotMessages');
    const form = document.getElementById('chatbotForm');
    const input = document.getElementById('chatbotInput');
    const sendBtn = document.getElementById('chatbotSendBtn');
    const suggestBtns = document.querySelectorAll('.chat-suggest-btn');

    if (!toggleBtn || !drawer || !form || !messagesEl || !input) return;

    let isSending = false;
    let lastFailedQuestion = null;

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) input.focus();
      else toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', () => {
      setOpen(!drawer.classList.contains('open'));
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => setOpen(false));
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setOpen(false);
      }
    });

    function appendMessage(role, text, extraHtml = '') {
      const div = document.createElement('div');
      div.className = `chat-msg ${role}`;
      div.textContent = text;
      if (extraHtml) {
        const sub = document.createElement('div');
        sub.style.marginTop = '8px';
        sub.innerHTML = extraHtml;
        div.appendChild(sub);
      }
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }

    async function askQuestion(question) {
      const q = (question || '').trim();
      if (!q || isSending) return;

      isSending = true;
      if (sendBtn) sendBtn.disabled = true;
      lastFailedQuestion = q;

      appendMessage('user', q);
      input.value = '';
      const loadingBubble = appendMessage('bot', 'Thinking...');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 14000);

      try {
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ message: q })
        });
        clearTimeout(timeout);

        let data = {};
        try { data = await resp.json(); } catch (err) {}

        loadingBubble.remove();

        if (resp.ok && data.reply) {
          appendMessage('bot', data.reply);
          lastFailedQuestion = null;
        } else if (resp.status === 503 || data.status === 'unconfigured') {
          appendMessage(
            'bot',
            'Assistant API credentials are not configured on this deployment yet. Browse verified sections directly or reach out via Contact.',
            '<a href="#contact" style="text-decoration:underline;color:var(--accent-ink);">Go to Contact Section</a>'
          );
        } else if (resp.status === 429) {
          appendMessage('error', 'Rate limit reached. Please wait a minute before sending another request.');
        } else {
          const retryId = `retry_${Date.now()}`;
          appendMessage(
            'error',
            data.error || 'Assistant service is currently unavailable.',
            `<button type="button" class="btn btn-secondary btn-sm" id="${retryId}">Retry</button>`
          );
          const rBtn = document.getElementById(retryId);
          if (rBtn) rBtn.addEventListener('click', () => askQuestion(lastFailedQuestion));
        }
      } catch (err) {
        clearTimeout(timeout);
        loadingBubble.remove();
        const isTimeout = err && err.name === 'AbortError';
        const retryId = `retry_${Date.now()}`;
        appendMessage(
          'error',
          isTimeout
            ? 'Request timed out after 14 seconds.'
            : 'Assistant endpoint unavailable in static preview (requires Vercel serverless environment). You can contact Harshit directly at harshitmishra1208@gmail.com.',
          `<div style="display:flex;gap:8px;flex-wrap:wrap;">
             <button type="button" class="btn btn-secondary btn-sm" id="${retryId}">Retry</button>
             <a href="#contact" class="btn btn-secondary btn-sm">Contact Section</a>
           </div>`
        );
        const rBtn = document.getElementById(retryId);
        if (rBtn) rBtn.addEventListener('click', () => askQuestion(lastFailedQuestion));
      } finally {
        isSending = false;
        if (sendBtn) sendBtn.disabled = false;
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      askQuestion(input.value);
    });

    suggestBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-q');
        if (q) askQuestion(q);
      });
    });
  }
})();
