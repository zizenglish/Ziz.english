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
        .ziz-snow-dusted {
          position: relative !important;
          overflow: visible !important;
        }
        .ziz-snow-dusted::before {
          content: "";
          position: absolute;
          left: -4px;
          right: -4px;
          top: -10px;
          height: 16px;
          pointer-events: none;
          border-radius: 999px 999px 10px 10px;
          background:
            radial-gradient(circle at 18% 65%, #ffffff 0 9px, transparent 10px),
            radial-gradient(circle at 50% 45%, #ffffff 0 12px, transparent 13px),
            radial-gradient(circle at 82% 62%, #ffffff 0 10px, transparent 11px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.96), rgba(235, 246, 255, 0.85));
          filter: drop-shadow(0 2px 4px rgba(15, 23, 42, 0.14));
          animation: zizSnowMelt 2.6s ease-out forwards;
        }
        @keyframes zizSnowMelt {
          0%   { opacity: 0; transform: translateY(-8px) scale(0.92); }
          14%  { opacity: 1; transform: translateY(0) scale(1.03); }
          70%  { opacity: 0.92; transform: translateY(1px) scale(1); }
          100% { opacity: 0; transform: translateY(4px) scale(0.96); }
        }
      `;
      document.head.appendChild(st);
    }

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
    const puffs = [];

    const resize = () => {
      cv.width = innerWidth;
      cv.height = innerHeight;
    };
    addEventListener('resize', resize);
    resize();

    const tick = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (state.snowEnabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        for (const f of flakes) {
          f.y += f.v;
          f.x += f.d;
          if (f.y > cv.height) {
            f.y = -6;
            f.x = Math.random() * cv.width;
          }
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.life -= 0.035;
        if (p.life <= 0) {
          puffs.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255,255,255,${p.life.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.rad, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button, a.btn-show, .btn, .chip, .spot, .page-btn');
      if (!btn || !state.snowEnabled) return;

      btn.classList.remove('ziz-snow-dusted');
      void btn.offsetWidth;
      btn.classList.add('ziz-snow-dusted');
      clearTimeout(btn._snowTimer);
      btn._snowTimer = setTimeout(() => btn.classList.remove('ziz-snow-dusted'), 2650);

      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + Math.min(8, r.height * 0.25);
      for (let i = 0; i < 14; i++) {
        puffs.push({
          x: cx + (Math.random() - 0.5) * r.width * 0.7,
          y: cy + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -1.2 - Math.random() * 2.2,
          g: 0.14,
          rad: 2 + Math.random() * 3.5,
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
