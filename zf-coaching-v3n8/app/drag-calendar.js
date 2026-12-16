// Dragging onto the calendars.
    // Dragging onto the calendars. One document-level handler serves every
    // re-render, so a page change never leaves a dead drop target behind.
    function saveProgramDays() {
      var program = PROGRAMS[S.programIdx];
      if (!program || !program.id) return Promise.resolve();
      return API.put('/api/programs/' + program.id + '/days', { days: program.days || [] })
        .catch(function (err) { apiErrorToast(err); });
    }
    /* ---------------------------------------------------------- drag and drop
       The drag and drop is built on the browser's own drag events, which never
       fire for a finger: on a phone nothing could be dragged at all. This layer
       turns a pointer drag (mouse, pen or finger) into the same drop the existing
       handlers already understand, so every surface that could be dragged with a
       mouse can be dragged with a finger, without a second implementation. */
    function zfDragPayload(el) {
      if (!el || !el.getAttribute) return null;
      if (el.hasAttribute('data-prog-exercise')) return 'zf-exercise:' + el.getAttribute('data-prog-exercise');
      if (el.hasAttribute('data-bk-session')) return 'zf-session:' + el.getAttribute('data-bk-session');
      if (el.hasAttribute('data-alt-row')) return el.getAttribute('data-alt-row');
      if (el.hasAttribute('data-prog-day')) return el.getAttribute('data-prog-day');
      return null;
    }
    function zfDropTargetAt(x, y) {
      var under = document.elementFromPoint(x, y);
      if (!under || !under.closest) return null;
      return under.closest('[data-prog-day],[data-bk-day],[data-alt-row]');
    }
    /* ------------------------------------------------- tap to add, for touch
       A finger drag is unreliable on a phone and covers the target while it
       happens, so touch gets the pattern phone apps use: tap the exercise, see it
       marked, tap the day it goes on. The pointer drag stays for mouse and pen. */
    var ZF_PICKED = null;
    function zfCoarsePointer() {
      return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    }
    function zfPickBar() {
      var bar = document.getElementById('zf-pick-bar');
      if (!ZF_PICKED) { if (bar) bar.remove(); return; }
      var chip = document.querySelector('[data-prog-exercise="' + ZF_PICKED + '"]');
      var name = chip ? chip.textContent.trim() : 'Exercise';
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'zf-pick-bar';
        bar.className = 'zf-pick-bar';
        document.body.appendChild(bar);
      }
      var html = '<span><strong>' + esc(name) + '</strong> selected, tap a training day to add it.</span>' +
        '<button class="btn sm" type="button" data-pick-cancel>' + tr('label.cancel') + '</button>';
      if (bar.dataset.picked !== ZF_PICKED + '|' + name) { bar.innerHTML = html; bar.dataset.picked = ZF_PICKED + '|' + name; }
    }
    /* The builder redraws itself, which throws away both the mark and the bar.
       Putting them back after a redraw is what makes the tap stick on screen. */
    function zfReapplyPick() {
      if (ZF_PICKED == null) return;
      document.querySelectorAll('[data-prog-exercise]').forEach(function (c) {
        c.classList.toggle('zf-picked', c.getAttribute('data-prog-exercise') === ZF_PICKED);
      });
      zfPickBar();
    }
    function zfClearPick() {
      ZF_PICKED = null;
      document.querySelectorAll('[data-prog-exercise]').forEach(function (c) { c.classList.remove('zf-picked'); });
      zfPickBar();
    }
    function zfPickExercise(chip) {
      var index = chip.getAttribute('data-prog-exercise');
      var same = ZF_PICKED === index;
      ZF_PICKED = same ? null : index;
      zfReapplyPick();
      setTimeout(zfReapplyPick, 0);
      setTimeout(zfReapplyPick, 120);
    }
    function zfAddPickedToDay(card) {
      if (ZF_PICKED == null) return false;
      var payload = 'zf-exercise:' + ZF_PICKED;
      var ev = new Event('drop', { bubbles: true, cancelable: true });
      try {
        Object.defineProperty(ev, 'dataTransfer', { value: { getData: function () { return payload; }, setData: function () {}, effectAllowed: 'all', dropEffect: 'copy' } });
      } catch (e) {}
      card.dispatchEvent(ev);
      zfClearPick();
      return true;
    }
    function zfInstallTapToAdd() {
      document.addEventListener('click', function (ev) {
        var t = ev.target && ev.target.closest ? ev.target : null;
        if (!t) return;
        if (t.closest('[data-pick-cancel]')) { zfClearPick(); return; }
        var chip = t.closest('[data-prog-exercise]');
        if (chip) { if (zfCoarsePointer()) zfPickExercise(chip); return; }
        var day = t.closest('[data-prog-day]');
        if (day && ZF_PICKED != null && !t.closest('button, a, input, select, textarea')) {
          if (zfAddPickedToDay(day)) ev.preventDefault();
        }
      }, true);
      var queued = false;
      new MutationObserver(function () {
        if (ZF_PICKED == null || queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; zfReapplyPick(); });
      }).observe(document.body, { childList: true, subtree: true });
    }

    function zfInstallPointerDrag() {
      var drag = null;
      var holdTimer = null;
      function clearHold() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
      function begin(el, ev) {
        drag.active = true;
        drag.el.classList.add('zf-dragging');
        document.body.classList.add('zf-dragging-active');
        try { if (el.setPointerCapture) el.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      // The browser's own drag would take over a mouse drag and cancel the pointer
      // events this layer depends on, so it is switched off for anything this
      // layer drags. The drop handlers are unchanged and still receive a drop.
      var DRAG_SELECTOR = '[data-prog-exercise],[data-bk-session],[data-alt-row],[data-prog-day]';
      document.addEventListener('dragstart', function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest(DRAG_SELECTOR)) ev.preventDefault();
      }, true);
      document.addEventListener('pointerdown', function (ev) {
        if (ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return; // touch has its own path below
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        var el = ev.target && ev.target.closest ? ev.target.closest(DRAG_SELECTOR) : null;
        if (!el) return;
        drag = { el: el, x: ev.clientX, y: ev.clientY, id: ev.pointerId, active: false, touch: ev.pointerType !== 'mouse', hover: null, payload: zfDragPayload(el) };
        if (drag.touch) {
          // A finger must be able to scroll a list, so a touch drag starts with a
          // short hold rather than on the first movement.
          clearHold();
          holdTimer = setTimeout(function () { if (drag && !drag.active) begin(drag.el, ev); }, 220);
        }
      }, true);
      document.addEventListener('pointermove', function (ev) {
        if (!drag || ev.pointerId !== drag.id) return;
        var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
        if (!drag.active) {
          if (drag.touch) { if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { clearHold(); drag = null; } return; }
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          begin(drag.el, ev);
        }
        if (ev.cancelable) ev.preventDefault();
        var target = zfDropTargetAt(ev.clientX, ev.clientY);
        if (drag.hover && drag.hover !== target) drag.hover.classList.remove('zf-drop-hover');
        drag.hover = target;
        if (target) target.classList.add('zf-drop-hover');
      }, { passive: false });
      function end(ev) {
        clearHold();
        if (!drag) return;
        var d = drag; drag = null;
        d.el.classList.remove('zf-dragging');
        document.body.classList.remove('zf-dragging-active');
        if (d.hover) d.hover.classList.remove('zf-drop-hover');
        if (!d.active || !d.payload) return;
        var target = zfDropTargetAt(ev.clientX, ev.clientY);
        if (!target) return;
        // Hand the drop to the handler that already knows what to do with it.
        var payload = d.payload;
        var ev2 = new Event('drop', { bubbles: true, cancelable: true });
        try {
          Object.defineProperty(ev2, 'dataTransfer', { value: { getData: function () { return payload; }, setData: function () {}, effectAllowed: 'all', dropEffect: 'move' } });
        } catch (e) {}
        target.dispatchEvent(ev2);
      }
      /* Touch gets its own path. A finger drag raises pointercancel the moment the
         browser decides it might be a scroll, which is why the pointer path alone
         left a phone unable to drag at all; touchmove is non-passive here so the
         scroll is refused while a drag is running. */
      var touchDrag = null;
      var touchHold = null;
      function touchBegin(el, point) {
        touchDrag = { el: el, x: point.clientX, y: point.clientY, active: true, hover: null, payload: zfDragPayload(el) };
        el.classList.add('zf-dragging');
        document.body.classList.add('zf-dragging-active');
      }
      document.addEventListener('touchstart', function (ev) {
        var el = ev.target && ev.target.closest ? ev.target.closest(DRAG_SELECTOR) : null;
        if (!el || ev.touches.length !== 1) return;
        var point = ev.touches[0];
        touchDrag = { el: el, x: point.clientX, y: point.clientY, active: false, hover: null, payload: zfDragPayload(el), start: point };
        // No preventDefault here: cancelling the touch would also cancel the click
        // that the tap-to-add path depends on. A quick swipe is meant to scroll;
        // the refusal happens on touchmove once a drag has actually started.
        touchHold = setTimeout(function () { if (touchDrag && !touchDrag.active) touchBegin(touchDrag.el, touchDrag.start); }, 220);
      }, { passive: false, capture: true });
      document.addEventListener('touchmove', function (ev) {
        if (!touchDrag) return;
        var point = ev.touches[0];
        if (!touchDrag.active) {
          if (Math.abs(point.clientX - touchDrag.x) > 10 || Math.abs(point.clientY - touchDrag.y) > 10) { clearTimeout(touchHold); touchDrag = null; }
          return;
        }
        if (ev.cancelable) ev.preventDefault();
        var target = zfDropTargetAt(point.clientX, point.clientY);
        if (touchDrag.hover && touchDrag.hover !== target) touchDrag.hover.classList.remove('zf-drop-hover');
        touchDrag.hover = target;
        if (target) target.classList.add('zf-drop-hover');
      }, { passive: false, capture: true });
      document.addEventListener('touchend', function (ev) {
        clearTimeout(touchHold);
        if (!touchDrag) return;
        var d = touchDrag; touchDrag = null;
        d.el.classList.remove('zf-dragging');
        document.body.classList.remove('zf-dragging-active');
        if (d.hover) d.hover.classList.remove('zf-drop-hover');
        if (!d.active || !d.payload) return;
        var point = (ev.changedTouches && ev.changedTouches[0]) || null;
        if (!point) return;
        var target = zfDropTargetAt(point.clientX, point.clientY);
        if (!target) return;
        var payload = d.payload;
        var ev2 = new Event('drop', { bubbles: true, cancelable: true });
        try {
          Object.defineProperty(ev2, 'dataTransfer', { value: { getData: function () { return payload; }, setData: function () {}, effectAllowed: 'all', dropEffect: 'move' } });
        } catch (e) {}
        target.dispatchEvent(ev2);
      }, { passive: true, capture: true });
      document.addEventListener('touchcancel', function () {
        clearTimeout(touchHold);
        if (!touchDrag) return;
        touchDrag.el.classList.remove('zf-dragging');
        document.body.classList.remove('zf-dragging-active');
        if (touchDrag.hover) touchDrag.hover.classList.remove('zf-drop-hover');
        touchDrag = null;
      }, { passive: true, capture: true });
      document.addEventListener('pointerup', end, true);
      document.addEventListener('pointercancel', function () { clearHold(); if (drag) { drag.el.classList.remove('zf-dragging'); document.body.classList.remove('zf-dragging-active'); if (drag.hover) drag.hover.classList.remove('zf-drop-hover'); drag = null; } }, true);
    }

    function bindCalendarDrops() {
      function targetOf(ev) {
        return ev.target && ev.target.closest ? ev.target.closest('[data-prog-day],[data-bk-day]') : null;
      }
      document.addEventListener('dragstart', function (ev) {
        var chip = ev.target && ev.target.closest ? ev.target.closest('[data-prog-exercise],[data-bk-session]') : null;
        if (!chip || !ev.dataTransfer) return;
        ev.dataTransfer.setData('text/plain', chip.hasAttribute('data-prog-exercise')
          ? 'zf-exercise:' + chip.getAttribute('data-prog-exercise')
          : 'zf-session:' + chip.getAttribute('data-bk-session'));
        ev.dataTransfer.effectAllowed = 'copy';
      });
      document.addEventListener('dragover', function (ev) {
        var cell = targetOf(ev);
        if (!cell) return;
        ev.preventDefault();
        cell.style.outline = '2px solid var(--ev-blue)';
      });
      document.addEventListener('dragleave', function (ev) {
        var cell = targetOf(ev);
        if (cell) cell.style.outline = '';
      });
      document.addEventListener('drop', function (ev) {
        var cell = targetOf(ev);
        if (!cell) return;
        ev.preventDefault();
        cell.style.outline = '';
        var payload = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || '';
        if (payload.indexOf('zf-exercise:') === 0 && cell.hasAttribute('data-prog-day')) {
          var exercise = EXERCISES_LIB[parseInt(payload.slice('zf-exercise:'.length), 10)];
          var program = PROGRAMS[S.programIdx];
          var dayIdx = parseInt(cell.getAttribute('data-prog-day'), 10);
          if (!exercise || !program || !program.days[dayIdx]) return;
          var day = program.days[dayIdx];
          day.ex = day.ex || [];
          if (day.ex.some(function (row) { return row[0] === exercise.n; })) { toast(exercise.n + ' is already on ' + day.n + '.'); return; }
          day.ex.push([exercise.n, '3 × 10', '60s']);
          renderAdmin();
          saveProgramDays();
          toast(exercise.n + ' added to ' + day.n + '.');
          return;
        }
        if (payload.indexOf('zf-session:') === 0 && cell.hasAttribute('data-bk-day')) {
          var sessionType = SESSION_TYPES[parseInt(payload.slice('zf-session:'.length), 10)];
          if (!sessionType) return;
          var members = USERS.filter(function (member) { return !member.archived; });
          bookSessionModal('1:1', null, {
            format: '1:1',
            client: members[0] ? members[0].n : '',
            trainer: COACH.name,
            session: sessionType.n,
            customName: '',
            customDuration: sessionType.dur || '60 min',
            customLocation: sessionType.loc || 'In-person',
            customDescription: '',
            date: cell.getAttribute('data-bk-day'),
            time: cell.getAttribute('data-bk-hour') ? String(cell.getAttribute('data-bk-hour')).padStart(2, '0') + ':00' : '18:00',
            status: 'Booked',
            repeat: '',
            clientNote: '',
            internalNote: '',
            noteKind: ''
          });
        }
      });
      // Tag filters that live on a page re-rendered many times a session.
      // Any change made on the program screen saves the days behind it, so the
      // arrows, add, edit and delete buttons persist the same way the drop does.
      document.addEventListener('click', function (ev) {
        var progBtn = ev.target && ev.target.closest ? ev.target.closest('[data-act^="prog-"]') : null;
        if (!progBtn) return;
        setTimeout(saveProgramDays, 120);
      });
      document.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest && !ev.target.closest('.col-actions')) {
          document.querySelectorAll('.row-menu').forEach(function (m) { m.hidden = true; });
        }
        var tagBtn = ev.target && ev.target.closest ? ev.target.closest('[data-mgtag]') : null;
        if (!tagBtn) return;
        S.mgTag = tagBtn.getAttribute('data-mgtag');
        renderAdmin();
      });
    }
    bindCalendarDrops();
    
