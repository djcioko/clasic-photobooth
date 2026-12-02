(() => {
  function ensureQrLibrary(callback) {
    if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
      callback(null, window.QRCode);
      return;
    }

    const existing = document.querySelector('script[data-qr-lib="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
          callback(null, window.QRCode);
        } else {
          callback(new Error('QRCode.toCanvas indisponibil'));
        }
      });
      existing.addEventListener('error', () => callback(new Error('Eroare la încărcarea librăriei QR')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js';
    script.async = true;
    script.dataset.qrLib = 'true';
    script.onload = () => {
      if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
        callback(null, window.QRCode);
      } else {
        callback(new Error('Librăria QR s-a încărcat fără toCanvas'));
      }
    };
    script.onerror = () => callback(new Error('Nu s-a putut descărca librăria QR'));
    document.head.appendChild(script);
  }

  function showCard(cardEl) {
    if (!cardEl) return;
    cardEl.classList.remove('hidden');
    cardEl.style.display = 'flex';
    cardEl.style.visibility = 'visible';
    cardEl.style.opacity = '1';
  }

  function hideCard(cardEl) {
    if (!cardEl) return;
    cardEl.classList.add('hidden');
    cardEl.style.display = 'none';
  }

  function buildPayload() {
    const ev = document.getElementById('input-event')?.value?.trim() || 'Eveniment';
    const salon = document.getElementById('input-salon')?.value?.trim() || 'Salon';
    const date = document.getElementById('input-date')?.value?.trim() || '';
    const time = new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return [
      'PhotoBooth Local',
      `Eveniment: ${ev}`,
      `Salon: ${salon}`,
      date ? `Data: ${date}` : null,
      `Ora: ${time}`
    ].filter(Boolean).join(' | ');
  }

  function renderQr() {
    const cardEl = document.getElementById('qr-side-card');
    const canvasEl = document.getElementById('qr-canvas');
    const captionEl = document.getElementById('qr-caption');
    const subcaptionEl = document.getElementById('qr-subcaption');

    showCard(cardEl);

    if (!canvasEl) {
      if (captionEl) captionEl.textContent = 'Eroare: lipsește #qr-canvas';
      return;
    }

    canvasEl.style.display = 'block';
    canvasEl.style.visibility = 'visible';

    const payload = buildPayload();
    if (captionEl) captionEl.textContent = 'QR Local (fără Cloudinary)';
    if (subcaptionEl) subcaptionEl.textContent = payload;

    ensureQrLibrary((err, QRCodeLib) => {
      if (err || !QRCodeLib) {
        if (captionEl) captionEl.textContent = 'Eroare librărie QR';
        if (subcaptionEl) subcaptionEl.textContent = err ? err.message : 'Necunoscută';
        return;
      }

      QRCodeLib.toCanvas(
        canvasEl,
        payload,
        {
          width: 220,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        },
        (renderErr) => {
          if (renderErr) {
            if (captionEl) captionEl.textContent = 'Eroare desenare QR';
            if (subcaptionEl) subcaptionEl.textContent = renderErr.message || String(renderErr);
          }
        }
      );
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btnQr = document.getElementById('btn-qr');
    const btnCloseQr = document.getElementById('btn-close-qr');
    const cardEl = document.getElementById('qr-side-card');

    if (btnQr) {
      btnQr.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        renderQr();
      }, true);
    }

    if (btnCloseQr) {
      btnCloseQr.addEventListener('click', () => hideCard(cardEl));
    }
  });
})();
