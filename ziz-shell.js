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
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const flakes = Array.from({ length: 45 }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 1.2 + Math.random() * 2.4,
      v: 0.4 + Math.random() * 0.9,
      d: (Math.random() - 0.5) * 0.6,
    }));
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
    addEventListener('resize', resize); resize();

    const tick = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (state.snowEnabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        for (const f of flakes) {
          f.y += f.v; f.x += f.d;
          if (f.y > cv.height) { f.y = -6; f.x = Math.random() * cv.width; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button, .btn, .chip, .spot');
      if (!btn || !state.snowEnabled) return;
      btn.classList.add('ziz-snow-dusted');
      clearTimeout(btn._snowTimer);
      btn._snowTimer = setTimeout(() => btn.classList.remove('ziz-snow-dusted'), 2400);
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
