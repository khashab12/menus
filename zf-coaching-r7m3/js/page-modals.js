    function formModal(titleKey, fields, onSave) {
      openModal(modalHead(TH(titleKey)) +
        fields.map(function (f) {
          return f.note ? '<p class="set-help">' + esc(f.note) + '</p>' :
            '<div style="margin-bottom:.8rem"><label class="field" for="' + f.id + '">' + TH(f.key) + '</label><input class="input" id="' + f.id + '" type="' + f.type + '" autocomplete="' + (f.ac || 'off') + '" /></div>';
        }).join('') +
        '<p class="form-error" id="fm-error" role="alert"></p>' +
        '<div class="btn-row"><button class="btn" data-close>' + TH('common.cancel') + '</button><button class="btn primary" id="fm-save">' + TH('common.save') + '</button></div>');
      var err = document.getElementById('fm-error');
      document.getElementById('fm-save').addEventListener('click', function () {
        err.textContent = '';
        onSave(function (msgKey) { err.textContent = T(msgKey); });
      });
    }

    function confirmModal(text, onYes) {
      openModal(modalHead(TH('settings.title')) + '<p style="margin-bottom:1.1rem">' + esc(text) + '</p>' +
        '<div class="btn-row"><button class="btn" data-close>' + TH('common.cancel') + '</button><button class="btn primary" id="confirm-yes">OK</button></div>');
      document.getElementById('confirm-yes').addEventListener('click', function () { closeModal(); onYes(); });
    }

    function openModal(html) {
      var modalRoot = document.getElementById('modal-root');
      if (!modalRoot) return;
      modalRoot.innerHTML = '<div style="position:fixed;inset:0;background:rgba(10,18,14,.5);z-index:90;display:flex;align-items:flex-end;justify-content:center" data-modal-bg>' +
        '<div style="background:var(--surface);width:100%;max-width:560px;max-height:92dvh;overflow-y:auto;border-radius:18px 18px 0 0;padding:1.4rem;margin:0 auto" role="dialog" aria-modal="true">' + html + '</div></div>';
      if (window.innerWidth > 760) modalRoot.firstChild.style.alignItems = 'center';
      modalRoot.querySelector('[data-modal-bg]').addEventListener('click', function (event) { if (event.target === event.currentTarget) closeModal(); });
      modalRoot.querySelectorAll('[data-close]').forEach(function (closeButton) { closeButton.addEventListener('click', closeModal); });
    }

    function closeModal() { var modalRoot = document.getElementById('modal-root'); if (modalRoot) modalRoot.innerHTML = ''; }

    function modalHead(title) { return '<div style="display:flex;align-items:center;gap:.6rem;margin-bottom:1rem"><h2 style="font-size:1.2rem;flex:1">' + title + '</h2><button class="btn ghost sm" data-close aria-label="Close">✕</button></div>'; }
