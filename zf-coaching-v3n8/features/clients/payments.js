// The client's money: what he was charged, what he paid, what came back, and what
// is still owed. Kept out of index.html, which carries the page and nothing more.

    // ---- payments: what the client was charged, what he paid, what came back.
    // The API speaks pounds both ways: it answers amounts and balances in pounds
    // and takes the amount in pounds (it keeps piastres inside). This screen used
    // to divide by 100 on the way in and multiply by 100 on the way out, so a
    // payment typed as 500 was stored as 50,000 and every amount recorded
    // anywhere else (an approved request) showed a hundred times too small.
    function egp(pounds) {
      var n = Number(pounds || 0);
      return n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ' + tr('payments.currency');
    }
    var PAYMENT_KINDS = { Charge: 'payments.kindCharge', Payment: 'payments.kindPayment', Refund: 'payments.kindRefund' };
    var PAYMENT_METHODS = { 'Cash': 'payments.methodCash', 'Instapay': 'payments.methodInstapay', 'Vodafone Cash': 'payments.methodVodafone', 'Bank transfer': 'payments.methodBank', 'Card': 'payments.methodCard' };
    function paymentKindLabel(kind) { return PAYMENT_KINDS[kind] ? tr(PAYMENT_KINDS[kind]) : String(kind || ''); }
    function paymentMethodLabel(method) { return PAYMENT_METHODS[method] ? tr(PAYMENT_METHODS[method]) : String(method || ''); }
    function reloadClientPayments(member) {
      if (!member || !member.id) return Promise.resolve();
      return API.get('/api/payments?memberId=' + encodeURIComponent(member.id)).then(function (data) {
        // The endpoint answers {rows, balance}; the record answers the same numbers
        // at the top. One shape from here on, so the panel has one thing to read.
        var rows = (data && (data.rows || data.entries)) || [];
        var balance = (data && data.balance) || data || {};
        member.payments = {
          charged: balance.charged || 0, paid: balance.paid || 0,
          refunded: balance.refunded || 0, due: balance.due || 0,
          entries: rows
        };
        renderAdmin();
      }, function () { renderAdmin(); });
    }
    function paymentModal(memberIdx) {
      var member = USERS[memberIdx]; if (!member) return;
      openModal(modalHead(tr('payments.addTitle', { name: member.n })) +
        '<form id="pay-form" class="u-d-grid_gap-_85rem">' +
        '<div class="grid c2 u-gap-_85rem"><div><label class="field">' + tr('payments.kind') + '</label><select class="input" id="pay-kind">' +
          ['Charge', 'Payment', 'Refund'].map(function (kind) { return '<option value="' + kind + '">' + paymentKindLabel(kind) + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('payments.amount') + '</label><input class="input" id="pay-amount" type="number" min="1" step="0.01" required placeholder="0" /></div></div>' +
        '<div class="grid c2 u-gap-_85rem"><div><label class="field">' + tr('payments.method') + '</label><select class="input" id="pay-method">' +
          Object.keys(PAYMENT_METHODS).map(function (method) { return '<option value="' + method + '">' + paymentMethodLabel(method) + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('label.date') + '</label><input class="input" id="pay-date" type="date" value="' + todayStr() + '" /></div></div>' +
        '<div><label class="field">' + tr('payments.note') + '</label><input class="input" id="pay-note" placeholder="' + tr('payments.noteHint') + '" /></div>' +
        '<button class="btn primary" type="submit">' + tr('payments.save') + '</button></form>');
      document.getElementById('pay-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var amountPounds = Number(document.getElementById('pay-amount').value);
        if (!amountPounds || amountPounds <= 0) { toast(tr('payments.badAmount')); return; }
        var body = {
          memberId: member.id,
          kind: document.getElementById('pay-kind').value,
          amount: Math.round(amountPounds * 100) / 100,
          currency: 'EGP',
          method: document.getElementById('pay-method').value,
          date: document.getElementById('pay-date').value || todayStr(),
          note: document.getElementById('pay-note').value.trim()
        };
        API.post('/api/payments', body).then(function () {
          closeModal();
          reloadClientPayments(member);
          toast(tr('payments.saved'));
        }, apiErrorToast);
      });
    }

