// OVERCLOCK Progressive Web App — Service Worker Registration, Install Prompt UI & Offline Indicator

export function detectStandaloneMode({ matchMedia, navigatorObj } = {}) {
  const mm = matchMedia || (typeof window !== 'undefined' ? window.matchMedia?.bind(window) : null);
  const nav = navigatorObj || (typeof navigator !== 'undefined' ? navigator : {});
  const mediaStandalone = !!(
    mm &&
    (mm('(display-mode: standalone)')?.matches || mm('(display-mode: fullscreen)')?.matches)
  );
  const iosStandalone = nav.standalone === true;
  return mediaStandalone || iosStandalone;
}

export function detectInstallPlatform(userAgent = '') {
  const ua = (userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

export function getInstallUiMode({ isInstalled, hasDeferredPrompt, platform }) {
  if (isInstalled) return 'hidden';
  if (hasDeferredPrompt) return 'native';
  if (platform === 'ios') return 'ios-guide';
  if (platform === 'android') return 'android-guide';
  return 'desktop-guide';
}

export function initPWA() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  // 1. Register Service Worker using relative paths (supports both root and GitHub Pages subpaths)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .catch(() => {
          // Silently ignore SW registration failure in restricted sandboxes
        });
    });
  }

  // 2. Wire In-App Install Button + Platform Install Modal
  const installBtn = document.getElementById('pwa-install-btn');
  const installModal = document.getElementById('pwa-install-modal');
  const installCloseBtn = document.getElementById('pwa-install-close');
  const installTitleEl = document.getElementById('pwa-install-title');
  const installStepsEl = document.getElementById('pwa-install-steps');
  const installNoteEl = document.getElementById('pwa-install-note');
  const offlineEl = document.getElementById('offline-indicator');

  let deferredPrompt = null;
  let isInstalled = detectStandaloneMode();
  const platform = detectInstallPlatform();
  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }

  function renderInstallButton() {
    if (!installBtn) return;
    const mode = getInstallUiMode({
      isInstalled,
      hasDeferredPrompt: !!deferredPrompt,
      platform,
    });
    if (mode === 'hidden') {
      installBtn.classList.add('hidden');
      return;
    }
    installBtn.classList.remove('hidden');
    installBtn.dataset.installMode = mode;
    const labelSpan = installBtn.querySelector('.pwa-install-label');
    if (labelSpan) {
      labelSpan.textContent = mode === 'ios-guide' ? 'ADD TO HOME' : 'INSTALL APP';
    }
  }

  function openGuideModal() {
    if (!installModal || !installStepsEl || !installTitleEl) return;

    if (platform === 'ios') {
      installTitleEl.textContent = 'INSTALL ON IPHONE / IPAD';
      installStepsEl.innerHTML = `
        <li>Open this page in <strong>Safari</strong> on your iPhone or iPad.</li>
        <li>Tap the <strong>Share</strong> icon in the bottom Safari toolbar.</li>
        <li>Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
      `;
    } else if (platform === 'android') {
      installTitleEl.textContent = 'INSTALL ON ANDROID';
      installStepsEl.innerHTML = `
        <li>Open this page directly in <strong>Chrome</strong> on your phone.</li>
        <li>Tap the <strong>⋮ Menu</strong> button in the top-right corner of Chrome.</li>
        <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to launch fullscreen offline.</li>
      `;
    } else {
      installTitleEl.textContent = 'INSTALL OVERCLOCK APP';
      installStepsEl.innerHTML = `
        <li>Open this page directly in <strong>Chrome</strong>, <strong>Edge</strong>, or <strong>Safari</strong>.</li>
        <li>On phone: use <strong>Install app</strong> (Android) or <strong>Share → Add to Home Screen</strong> (iOS).</li>
        <li>On desktop: click the <strong>Install</strong> icon in the browser address bar.</li>
      `;
    }

    if (installNoteEl) {
      installNoteEl.textContent = inIframe
        ? 'Tip: If viewing inside an embedded preview, open the direct app URL in your phone browser first so your browser can show the native install prompt.'
        : 'Once installed, OVERCLOCK launches full-screen from your home screen and plays offline with your saved progress.';
    }

    installModal.classList.remove('hidden');
  }

  function closeGuideModal() {
    if (installModal) installModal.classList.add('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    renderInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    deferredPrompt = null;
    closeGuideModal();
    renderInstallButton();
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        try {
          await deferredPrompt.prompt();
          const choice = await deferredPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            isInstalled = true;
            deferredPrompt = null;
            renderInstallButton();
            return;
          }
        } catch {
          // Fall through to guided modal if browser blocks prompt
        }
      }
      openGuideModal();
    });
  }

  if (installCloseBtn) {
    installCloseBtn.addEventListener('click', closeGuideModal);
  }
  if (installModal) {
    installModal.addEventListener('click', (e) => {
      if (e.target === installModal) closeGuideModal();
    });
  }

  // 3. Offline State Indicator
  function syncOnlineState() {
    if (!offlineEl) return;
    const offline = navigator.onLine === false;
    offlineEl.classList.toggle('hidden', !offline);
  }

  window.addEventListener('online', syncOnlineState);
  window.addEventListener('offline', syncOnlineState);

  renderInstallButton();
  syncOnlineState();

  return {
    renderInstallButton,
    openGuideModal,
    closeGuideModal,
  };
}

// Auto-initialize when loaded as a browser module
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initPWA(), { once: true });
  } else {
    initPWA();
  }
}
