// The one dialog: every screen opens its form through here, so a dialog looks and
// closes the same wherever it came from. The code is unchanged; the file moved.

    function openModal(html, wide) {
      var r = document.getElementById('modal-root');
      if (!r) {
        // The shell draws the dialog's home. A screen that opens a dialog before
        // the shell is ready used to get nothing at all: the button did nothing
        // and said nothing. Make the home instead of dropping the dialog.
        r = document.createElement('div');
        r.id = 'modal-root';
        document.body.appendChild(r);
      }
      acquireScrollLock('modal');
      r.innerHTML = '<div class="ev-modal-bg" data-modal-bg>' +
        '<div class="ev-modal' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' +
        '<button class="ev-modal-x" data-close aria-label="' + tr('label.close') + '">' + ic('x') + '</button>' +
        '<div class="ev-modal-fixedhead"></div>' +
        '<div class="ev-modal-body">' + html + '</div></div></div>';
      // A modal that asks for a subscription gets its packages from the server,
      // and the select is filled the moment they land.
      if (typeof zfSubscriptionsLoad === 'function') zfSubscriptionsLoad();
      // Whatever the dialog is, its heading belongs beside the close button and
      // stays there: a form that scrolled its own title away left a coach looking
      // at fields with no idea what they were editing.
      var headNode = r.querySelector('.ev-modal-body > .ev-modal-head');
      if (headNode) r.querySelector('.ev-modal-fixedhead').appendChild(headNode);
      r.querySelector('[data-modal-bg]').addEventListener('click', function (e) { if (e.target === e.currentTarget) closeModal(); });
      r.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
    }

    function closeModal() {
      var r = document.getElementById('modal-root');
      if (r) r.innerHTML = '';
      releaseScrollLock('modal');
    }

    function modalHead(t) { return '<div class="ev-modal-head"><h2>' + t + '</h2></div>'; }
