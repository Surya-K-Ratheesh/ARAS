    // === Theme Toggle ===
    function toggleTheme() {
      const html = document.documentElement;
      const isLight = html.classList.toggle('light-mode');
      const btn = document.getElementById('themeToggle');
      btn.innerHTML = isLight ? '&#9790;' : '&#9789;';
      localStorage.setItem('aras-theme', isLight ? 'light' : 'dark');
    }

    // Load saved theme
    if (localStorage.getItem('aras-theme') !== 'dark') {
      document.documentElement.classList.add('light-mode');
      document.getElementById('themeToggle').innerHTML = '&#9790;';
    }

    // === UI Functions ===
    document.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          card.click();
        }
      });
    });

    function toggleCard(el) {
      el.setAttribute('aria-expanded', el.classList.toggle('expanded'));
    }

    function toggleClient(el) {
      el.setAttribute('aria-expanded', el.classList.toggle('expanded'));
    }

    function toggleNav() {
      const open = document.getElementById('navLinks').classList.toggle('open');
      document.getElementById('hamburger').setAttribute('aria-expanded', open);
    }

    // Close nav on link click
    document.querySelectorAll('#navLinks a').forEach(a => {
      a.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').setAttribute('aria-expanded', false);
      });
    });

    // Fade-in for content blocks (not whole sections), triggered before they scroll into view
    const revealTargets = document.querySelectorAll('.section:not(#hero) .section-inner > *');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px 120px 0px' });
      revealTargets.forEach(el => { el.classList.add('reveal'); observer.observe(el); });
    }

    // === ARAS.Ai Chat ===
    function toggleChat() {
      document.getElementById('chatPanel').classList.toggle('open');
    }

    function formatChat(text) {
      return text
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
    }
    function addMessage(text, sender) {
      const msgs = document.getElementById('chatMessages');
      const div = document.createElement('div');
      div.className = 'msg ' + sender;
      div.innerHTML = formatChat(text);
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }

    async function sendMessage() {
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;

      addMessage(text, 'user');
      input.value = '';

      const msgs = document.getElementById('chatMessages');
      const typing = document.createElement('div');
      typing.className = 'msg bot';
      typing.innerHTML = '<span class="typing">&#9632;</span>';
      msgs.appendChild(typing);
      msgs.scrollTop = msgs.scrollHeight;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text })
        });
        const data = await res.json();
        typing.remove();
        if (data.reply) {
          addMessage(data.reply, 'bot');
        } else {
          addMessage('Error: ' + (data.error || 'Failed to get response'), 'bot');
        }
      } catch (e) {
        typing.remove();
        addMessage('Network error. Check your connection.', 'bot');
      }
    }

    // === Contact Form ===
    async function submitContact(e) {
      e.preventDefault();
      const btn = document.getElementById('cfSubmit');
      const result = document.getElementById('cfResult');
      btn.disabled = true;
      btn.textContent = 'Sending...';
      result.className = 'cf-result';

      try {
        const r = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: document.getElementById('cfName').value,
            email: document.getElementById('cfEmail').value,
            phone: document.getElementById('cfPhone').value,
            message: document.getElementById('cfMessage').value
          })
        });
        const d = await r.json();
        result.textContent = d.message || (d.success ? 'Thank you!' : d.error);
        result.className = 'cf-result ' + (d.success ? 'ok' : 'err');
        if (d.success) document.getElementById('contactForm').reset();
      } catch (e) {
        result.textContent = 'Network error. Try again later.';
        result.className = 'cf-result err';
      }
      btn.disabled = false;
      btn.textContent = 'Send Message';
    }
  
