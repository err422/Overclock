// Unified Mobile & Touch Controls:
// - Floating left virtual movement joystick
// - Dual Aim Mode: Twin-Stick (floating right aim stick) OR Smart Auto-Aim (live in-game toggle)
// - Auto-Fire ON by default on touch devices with live manual toggle
// - Ergonomic bottom-right thumb arc action buttons (Dash, Overclock, contextual Interact)
// - Landscape & Portrait responsive layout support

const PREFS_KEY = 'overclock_touch_prefs_v1';

// Pure dash direction resolver:
// - Always honors keyboard WASD/Arrows or active touch movement stick
// - On mobile when thumb just lifted, preserves current travel velocity
// - On mobile stationary with Auto-Aim locked on a target, evades AWAY from the enemy
// - Otherwise falls back to facing/aim angle
export function computeDashDirection({
  kbX = 0,
  kbY = 0,
  touchEnabled = false,
  touchMoveVec = null,
  vx = 0,
  vy = 0,
  angle = 0,
  isTouchAutoAim = false,
  hasAutoTarget = false,
} = {}) {
  if (kbX !== 0 || kbY !== 0) {
    const len = Math.hypot(kbX, kbY);
    return { dx: kbX / len, dy: kbY / len };
  }

  if (touchEnabled && touchMoveVec) {
    const mLen = Math.hypot(touchMoveVec.x, touchMoveVec.y);
    if (mLen > 0.08) {
      return { dx: touchMoveVec.x / mLen, dy: touchMoveVec.y / mLen };
    }
  }

  if (touchEnabled) {
    const vLen = Math.hypot(vx, vy);
    if (vLen > 25) {
      return { dx: vx / vLen, dy: vy / vLen };
    }
    if (isTouchAutoAim && hasAutoTarget) {
      return { dx: -Math.cos(angle), dy: -Math.sin(angle) };
    }
  }

  return { dx: Math.cos(angle), dy: Math.sin(angle) };
}

export class TouchController {
  constructor({ canvas, overlayEl, aimToggleBtn, fireToggleBtn, dashBtn, ocBtn, interactBtn, onDash, onOverclock, onInteract }) {
    this.canvas = canvas;
    this.overlayEl = overlayEl;
    this.aimToggleBtn = aimToggleBtn;
    this.fireToggleBtn = fireToggleBtn;
    this.dashBtn = dashBtn;
    this.ocBtn = ocBtn;
    this.interactBtn = interactBtn;
    this.onDash = onDash;
    this.onOverclock = onOverclock;
    this.onInteract = onInteract;

    // Load saved preferences (default: auto-aim + auto-fire ready immediately, switchable to twin-stick!)
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    } catch {
      saved = {};
    }
    this.aimMode = saved.aimMode === 'twin' ? 'twin' : 'auto'; // 'auto' | 'twin'
    this.autoFire = saved.autoFire !== undefined ? Boolean(saved.autoFire) : true;

    this.enabled = false;
    this.movePointerId = null;
    this.moveOrigin = { x: 0, y: 0 };
    this.movePos = { x: 0, y: 0 };
    this.moveVec = { x: 0, y: 0 };

    this.aimPointerId = null;
    this.aimOrigin = { x: 0, y: 0 };
    this.aimPos = { x: 0, y: 0 };
    this.aimAngle = 0;
    this.aimActive = false;

    this.maxRadius = 54;
    this.autoTargetPos = null;

    this._detectTouch();
    this._bindEvents();
    this._syncToggleLabels();
  }

  _detectTouch() {
    const coarse = typeof window !== 'undefined' && (
      'ontouchstart' in window ||
      (navigator && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 920
    );
    this.setEnabled(Boolean(coarse));
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (this.overlayEl) {
      this.overlayEl.classList.toggle('touch-active', flag);
    }
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('is-touch', flag);
    }
  }

  _savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ aimMode: this.aimMode, autoFire: this.autoFire }));
    } catch {
      // ignore storage errors
    }
  }

  _syncToggleLabels() {
    if (this.aimToggleBtn) {
      this.aimToggleBtn.textContent = this.aimMode === 'twin' ? 'AIM: STICK' : 'AIM: AUTO';
      this.aimToggleBtn.classList.toggle('active-mode', this.aimMode === 'auto');
    }
    if (this.fireToggleBtn) {
      this.fireToggleBtn.textContent = this.autoFire ? 'FIRE: AUTO' : 'FIRE: HOLD';
      this.fireToggleBtn.classList.toggle('active-mode', this.autoFire);
    }
  }

  reset() {
    this.movePointerId = null;
    this.moveVec.x = 0;
    this.moveVec.y = 0;
    this.aimPointerId = null;
    this.aimActive = false;
    this.autoTargetPos = null;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 920 || (navigator && navigator.maxTouchPoints > 0)) {
        this.setEnabled(true);
      }
    });

    if (this.aimToggleBtn) {
      this.aimToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.aimMode = this.aimMode === 'auto' ? 'twin' : 'auto';
        this.aimPointerId = null;
        this.aimActive = false;
        this._syncToggleLabels();
        this._savePrefs();
      });
    }

    if (this.fireToggleBtn) {
      this.fireToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.autoFire = !this.autoFire;
        this._syncToggleLabels();
        this._savePrefs();
      });
    }

    const bindAction = (btn, cb) => {
      if (!btn) return;
      const fire = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.setEnabled(true);
        cb();
      };
      btn.addEventListener('touchstart', fire, { passive: false });
      btn.addEventListener('mousedown', fire);
    };

    bindAction(this.dashBtn, () => this.onDash && this.onDash());
    bindAction(this.ocBtn, () => this.onOverclock && this.onOverclock());
    bindAction(this.interactBtn, () => this.onInteract && this.onInteract());

    // Multi-touch virtual sticks directly on game canvas
    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        this.setEnabled(true);
        if (document.body.dataset.state !== 'playing') return;
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        for (const t of e.changedTouches) {
          const x = t.clientX - rect.left;
          const y = t.clientY - rect.top;
          const isLeftHalf = x < rect.width * 0.5;
          if (isLeftHalf && this.movePointerId === null) {
            this.movePointerId = t.identifier;
            this.moveOrigin = { x, y };
            this.movePos = { x, y };
            this.moveVec = { x: 0, y: 0 };
          } else if (!isLeftHalf && this.aimPointerId === null) {
            this.aimPointerId = t.identifier;
            this.aimOrigin = { x, y };
            this.aimPos = { x, y };
            this.aimActive = true;
          }
        }
      },
      { passive: false }
    );

    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        if (document.body.dataset.state !== 'playing') return;
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        for (const t of e.changedTouches) {
          const x = t.clientX - rect.left;
          const y = t.clientY - rect.top;
          if (t.identifier === this.movePointerId) {
            const dx = x - this.moveOrigin.x;
            const dy = y - this.moveOrigin.y;
            const d = Math.hypot(dx, dy);
            const clamped = Math.min(d, this.maxRadius);
            const ang = Math.atan2(dy, dx);
            this.movePos = {
              x: this.moveOrigin.x + Math.cos(ang) * clamped,
              y: this.moveOrigin.y + Math.sin(ang) * clamped,
            };
            if (d > 6) {
              const mag = clamped / this.maxRadius;
              this.moveVec = { x: Math.cos(ang) * mag, y: Math.sin(ang) * mag };
            } else {
              this.moveVec = { x: 0, y: 0 };
            }
          } else if (t.identifier === this.aimPointerId) {
            const dx = x - this.aimOrigin.x;
            const dy = y - this.aimOrigin.y;
            const d = Math.hypot(dx, dy);
            const clamped = Math.min(d, this.maxRadius);
            const ang = Math.atan2(dy, dx);
            this.aimPos = {
              x: this.aimOrigin.x + Math.cos(ang) * clamped,
              y: this.aimOrigin.y + Math.sin(ang) * clamped,
            };
            if (d > 8) {
              this.aimAngle = ang;
            }
            this.aimActive = true;
          }
        }
      },
      { passive: false }
    );

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.movePointerId) {
          this.movePointerId = null;
          this.moveVec = { x: 0, y: 0 };
        }
        if (t.identifier === this.aimPointerId) {
          this.aimPointerId = null;
          this.aimActive = false;
        }
      }
    };
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
  }

  // Compute smart Auto-Aim angle toward highest-priority nearby hostile (or destructible prop if none)
  computeAutoAim(player, enemies, obstacles) {
    let best = null;
    let bestScore = Infinity;
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d > 780) continue;
      // Prioritize closer foes, with slight bias toward bosses/elites
      const priority = e.type === 'boss' ? d * 0.72 : e.isElite ? d * 0.85 : d;
      if (priority < bestScore) {
        bestScore = priority;
        best = e;
      }
    }
    if (!best && obstacles) {
      for (const o of obstacles) {
        if (!o.destructible || o.hp <= 0) continue;
        const d = Math.hypot(o.x - player.x, o.y - player.y);
        if (d < 360 && d < bestScore) {
          bestScore = d;
          best = o;
        }
      }
    }
    if (best) {
      this.autoTargetPos = { x: best.x, y: best.y, r: best.r || 18 };
      return Math.atan2(best.y - player.y, best.x - player.x);
    }
    this.autoTargetPos = null;
    return null;
  }

  updateButtonStates({ dashPct, ocUnlocked, ocCharge, ocActive, interactLabel }) {
    if (!this.enabled) return;
    if (this.dashBtn) {
      this.dashBtn.style.setProperty('--cd-pct', `${Math.round(dashPct * 100)}%`);
      this.dashBtn.classList.toggle('ready', dashPct >= 0.99);
    }
    if (this.ocBtn) {
      this.ocBtn.classList.toggle('hidden', !ocUnlocked);
      this.ocBtn.classList.toggle('ready', ocCharge >= 100 || ocActive);
      this.ocBtn.classList.toggle('active-mode', ocActive);
      this.ocBtn.textContent = ocActive ? 'OVCL!' : ocCharge >= 100 ? 'OVCL' : `${Math.floor(ocCharge)}%`;
    }
    if (this.interactBtn) {
      const show = Boolean(interactLabel);
      this.interactBtn.classList.toggle('hidden', !show);
      if (show) this.interactBtn.textContent = interactLabel;
    }
  }

  // Draw floating virtual joystick visuals + subtle auto-aim target lock on canvas
  drawOverlay(ctx, camX, camY, cameraZoom = 1) {
    if (!this.enabled) return;

    // Subtle auto-aim lock reticle in world coordinates (converted to screen)
    if (this.aimMode === 'auto' && this.autoTargetPos) {
      const sx = (this.autoTargetPos.x - camX) * cameraZoom;
      const sy = (this.autoTargetPos.y - camY) * cameraZoom;
      const r = (this.autoTargetPos.r + 8) * cameraZoom;
      ctx.save();
      ctx.strokeStyle = 'rgba(60, 242, 255, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Left movement joystick ring
    if (this.movePointerId !== null) {
      ctx.save();
      ctx.strokeStyle = 'rgba(60, 242, 255, 0.45)';
      ctx.fillStyle = 'rgba(60, 242, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.moveOrigin.x, this.moveOrigin.y, this.maxRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(60, 242, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(this.movePos.x, this.movePos.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Right aim joystick ring (in Twin-Stick mode or when dragging right side)
    if (this.aimPointerId !== null && this.aimMode === 'twin') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 184, 48, 0.52)';
      ctx.fillStyle = 'rgba(255, 184, 48, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.aimOrigin.x, this.aimOrigin.y, this.maxRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 184, 48, 0.78)';
      ctx.beginPath();
      ctx.arc(this.aimPos.x, this.aimPos.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
