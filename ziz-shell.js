(() => {
  const STORAGE_PREFIX = 'ziz_lesson_v1:';
  const params = new URLSearchParams(location.search);
  const lessonId = params.get('lesson') || location.pathname;
  const roomCode = params.get('room') || 'solo';
  const role = params.get('role') || 'student'; // 'teacher' | 'student'
  const storageKey = `${STORAGE_PREFIX}${lessonId}:${roomCode}`;

  const state = {
    checkpoint: null,
    answers: {},
    strokes: [],
    notes: [],
    texts: [],
    followTeacher: role === 'student',
    snowEnabled: true,
    tool: 'cursor',
    color: '#C86D51',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) Object.assign(state, JSON.parse(raw));
    } catch (_) {}
  }

  const channel = 'BroadcastChannel' in window
    ? new BroadcastChannel(`ziz_room_${roomCode}`)
    : null;

  let syncTimer = null;
  function saveState(broadcast = true) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (_) {}
    if (broadcast && channel) {
      channel.postMessage({ type: 'STATE_SYNC', sender: role, payload: state });
    }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      window.ZIZ_ON_PERSIST?.({ roomCode, lessonId, role, state });
    }, 600);
  }

  // 1. Strip rich/dark formatting on paste (e.g., from Gemini)
  document.addEventListener('paste', (e) => {
    const el = e.target.closest('textarea, input[type="text"], [contenteditable="true"]');
    if (!el) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
    if (el.isContentEditable) {
      document.execCommand('insertText', false, text);
    } else {
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      el.value = el.value.slice(0, start) + text + el.value.slice(end);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, true);

  // 2. Snowfall + snow-dusted click feedback
function initSnow() {
  if (!document.getElementById('ziz-snow-style')) {
    const st = document.createElement('style');
    st.id = 'ziz-snow-style';
    st.textContent = `
      .ziz-snow-pile {
        position: fixed;
        pointer-events: none;
        z-index: 9998;
        transform-origin: bottom center;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s ease;
        filter: drop-shadow(0 2px 3px rgba(30, 58, 95, 0.28));
      }
      .ziz-snow-pile svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
    `;
    document.head.appendChild(st);
  }

  // 1. Виразний фоновий сніг (сніжинки з контуром/тінню, щоб не зливались з білим)
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  const flakes = Array.from({ length: 65 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: 4 + Math.random() * 6.5,
    v: 0.55 + Math.random() * 1.1,
    d: (Math.random() - 0.5) * 0.7,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.025,
    alpha: 0.78 + Math.random() * 0.22,
  }));

  const bursts = [];

  const resize = () => {
    cv.width = innerWidth;
    cv.height = innerHeight;
  };
  addEventListener('resize', resize);
  resize();

  function drawFlake(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.alpha;
    ctx.strokeStyle = 'rgba(71, 118, 163, 0.55)';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.3;

    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-f.r, 0);
      ctx.lineTo(f.r, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.beginPath();
    ctx.arc(0, 0, f.r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const tick = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);

    if (state.snowEnabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const f of flakes) {
        f.y += f.v;
        f.x += f.d + Math.sin(f.y * 0.02) * 0.25;
        f.rot += f.vr;
        if (f.y > cv.height + 16) {
          f.y = -16;
          f.x = Math.random() * cv.width;
        }
        if (f.x < -16) f.x = cv.width + 16;
        if (f.x > cv.width + 16) f.x = -16;
        drawFlake(f);
      }
    }

    // Сніжинки, що падають просто на клікнутий елемент
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.12;
      b.rot += b.vr;
      b.life -= 0.025;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      drawFlake({ ...b, alpha: Math.max(0, b.life) });
      ctx.restore();
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // 2. Навалювання снігової груди на БУДЬ-ЩО при кліку (і накопичення при повторних кліках)
  const piles = new WeakMap();

  function getOrCreatePile(el, rect) {
    let entry = piles.get(el);
    if (!entry) {
      const node = document.createElement('div');
      node.className = 'ziz-snow-pile';
      const w = Math.max(36, Math.min(rect.width + 8, 420));
      node.innerHTML = `
        <svg viewBox="0 0 200 36" preserveAspectRatio="none">
          <path d="M4,34 Q18,10 42,20 Q68,2 102,16 Q136,0 164,18 Q186,8 196,34 Z"
                fill="#ffffff" stroke="rgba(71,118,163,0.45)" stroke-width="2"/>
          <circle cx="48" cy="18" r="4" fill="#eef6ff"/>
          <circle cx="118" cy="13" r="5" fill="#eef6ff"/>
          <circle cx="162" cy="19" r="3.5" fill="#eef6ff"/>
        </svg>`;
      document.body.appendChild(node);
      entry = { node, stacks: 1, timer: null };
      piles.set(el, entry);
    } else {
      entry.stacks = Math.min(entry.stacks + 1, 4);
    }

    const width = Math.max(36, Math.min(rect.width + 8, 420));
    const height = 14 + entry.stacks * 7;
    entry.node.style.width = `${width}px`;
    entry.node.style.height = `${height}px`;
    entry.node.style.left = `${rect.left + (rect.width - width) / 2}px`;
    entry.node.style.top = `${rect.top - height + 6}px`;
    entry.node.style.opacity = '1';
    entry.node.style.transform = `translateY(-2px) scaleY(${0.92 + entry.stacks * 0.14})`;

    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => {
      entry.node.style.opacity = '0';
      entry.node.style.transform = 'translateY(6px) scaleY(0.5)';
      setTimeout(() => {
        entry.node.remove();
        piles.delete(el);
      }, 900);
    }, 3200);
  }

  document.addEventListener('pointerdown', (e) => {
    if (!state.snowEnabled) return;
    const target = e.target.closest(
      'button, a, input, select, textarea, .card, .btn-show, .page-btn, .nav-tab, .filter-label, .hw-card'
    ) || e.target;
    if (!target || target === document.body || target === document.documentElement) return;

    const rect = target.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;

    getOrCreatePile(target, rect);

    for (let i = 0; i < 16; i++) {
      bursts.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.top - 8 - Math.random() * 24,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 0.6 + Math.random() * 1.8,
        r: 4.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.08,
        life: 1,
      });
    }
  });
}
  // 3. Document-anchored annotation layer
  function initAnnotations() {
    const layer = document.createElement('div');
    layer.id = 'ziz-doc-layer';
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:9980;';
    document.body.appendChild(layer);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;';
    layer.appendChild(svg);

    const notesHost = document.createElement('div');
    notesHost.style.cssText = 'position:absolute;inset:0;';
    layer.appendChild(notesHost);

    const syncLayerSize = () => {
      layer.style.width = `${document.documentElement.scrollWidth}px`;
      layer.style.height = `${document.documentElement.scrollHeight}px`;
    };
    new ResizeObserver(syncLayerSize).observe(document.body);
    syncLayerSize();

    let activePath = null;
    const renderStrokes = () => {
      svg.innerHTML = state.strokes.map(s =>
        `<path d="${s.d}" fill="none" stroke="${s.color}" stroke-width="${s.width}" stroke-opacity="${s.alpha}" stroke-linecap="round" stroke-linejoin="round"/>`
      ).join('');
    };

    const renderNotes = () => {
      notesHost.innerHTML = '';
      for (const n of state.notes) {
        const card = document.createElement('div');
        card.className = n.kind === 'text' ? 'ziz-text-box' : 'ziz-sticky-note';
        card.style.cssText = `
          position:absolute;left:${n.x}px;top:${n.y}px;
          width:${n.w || 220}px;height:${n.h || 130}px;
          resize:both;overflow:auto;pointer-events:auto;
        `;
        const ta = document.createElement('textarea');
        ta.value = n.text || '';
        ta.placeholder = n.kind === 'text' ? 'Type note…' : 'Sticky note…';
        ta.oninput = () => { n.text = ta.value; saveState(); };

        new ResizeObserver(() => {
          n.w = card.offsetWidth; n.h = card.offsetHeight;
          saveState(false);
        }).observe(card);

        card.appendChild(ta);
        notesHost.appendChild(card);
      }
    };

    document.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#ziz-pill-dock, .ziz-sticky-note, .ziz-text-box')) return;
      if (state.tool !== 'pen' && state.tool !== 'highlighter') return;
      const x = e.pageX, y = e.pageY;
      activePath = {
        d: `M ${x} ${y}`,
        color: state.tool === 'highlighter' ? '#F5D061' : state.color,
        width: state.tool === 'highlighter' ? 18 : 3,
        alpha: state.tool === 'highlighter' ? 0.35 : 0.92,
      };
      state.strokes.push(activePath);
    });

    document.addEventListener('pointermove', (e) => {
      if (!activePath) return;
      activePath.d += ` L ${e.pageX} ${e.pageY}`;
      renderStrokes();
    });

    document.addEventListener('pointerup', () => {
      if (!activePath) return;
      activePath = null;
      saveState();
    });

    window.ZIZ_SHELL = {
      setTool(t) { state.tool = t; },
      addNote(kind = 'sticky') {
        state.notes.push({
          id: crypto.randomUUID?.() || String(Date.now()),
          kind,
          x: 120 + Math.random() * 120,
          y: window.scrollY + 140,
          w: kind === 'text' ? 260 : 210,
          h: kind === 'text' ? 90 : 140,
          text: '',
        });
        renderNotes(); saveState();
      },
      undo() { state.strokes.pop(); renderStrokes(); saveState(); },
      clearAll() { state.strokes = []; state.notes = []; renderStrokes(); renderNotes(); saveState(); },
      toggleSnow() { state.snowEnabled = !state.snowEnabled; saveState(false); },
      setCheckpoint(cp) { state.checkpoint = cp; saveState(); },
    };

    renderStrokes();
    renderNotes();
  }

  // 4. Live room sync (scroll + quest checkpoint)
  if (channel) {
    channel.onmessage = ({ data }) => {
      if (data?.type !== 'STATE_SYNC' || data.sender === role) return;
      Object.assign(state, data.payload);
      localStorage.setItem(storageKey, JSON.stringify(state));
      if (state.followTeacher && typeof data.scrollY === 'number') {
        window.scrollTo({ top: data.scrollY, behavior: 'smooth' });
      }
      window.ZIZ_ON_REMOTE_STATE?.(state);
    };
    if (role === 'teacher') {
      addEventListener('scroll', () => {
        channel.postMessage({ type: 'STATE_SYNC', sender: 'teacher', payload: state, scrollY: scrollY });
      }, { passive: true });
    }
  }

  loadState();
  addEventListener('DOMContentLoaded', () => {
    initSnow();
    initAnnotations();
  });
})();
