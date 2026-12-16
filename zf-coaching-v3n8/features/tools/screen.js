// The tools screen: the four calculators the coach uses with a client, each one
// showing its working, its formula and where the formula comes from. Inline in
// index.html until the screen split; the code is unchanged, only the file moved.

    // The four tools he asked for. Every one of them shows its working, its
    // formula and where the formula comes from, because a coach reads these to a
    // real client.
    function pageTools() {
      var active = S.toolTab || 'bmr-katch';
      // The record the button loaded, when it belongs to the client picked now;
      // otherwise whatever the list already holds.
      var loaded = window.TOOL_CLIENT && window.TOOL_CLIENT.id === S.toolClientId ? window.TOOL_CLIENT : null;
      var who = loaded || (USERS || []).filter(function (u) { return u && u.id === S.toolClientId; })[0] || null;
      var prefill = (who && who.tools && who.tools.available) ? who.tools : null;
      function input(id, label, value, type, extra) {
        return '<div><label class="field" for="' + id + '">' + label + '</label>' +
          '<input class="input" id="' + id + '" type="' + (type || 'number') + '" value="' + (value == null ? '' : esc(String(value))) + '" ' + (extra || '') + ' /></div>';
      }
      var weight = prefill ? prefill.weightKg : '';
      var height = prefill ? prefill.heightCm : '';
      var age = prefill ? prefill.age : '';
      var bodyFat = prefill ? prefill.bodyFatPct : '';
      var clientPicker = '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;align-items:flex-end;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:200px"><label class="field" for="tool-client">' + tr('tools.workOnClient') + '</label>' +
        '<select class="input" id="tool-client"><option value="">' + tr('tools.noClient') + '</option>' +
        (USERS || []).filter(function (u) { return u && !u.archived; }).map(function (u) {
          return '<option value="' + esc(u.id) + '"' + (u.id === S.toolClientId ? ' selected' : '') + '>' + esc(u.n) + ' · ' + esc(u.code || '') + '</option>';
        }).join('') + '</select></div>' +
        '<button class="btn" data-act="tool-load-client">' + tr('tools.loadNumbers') + '</button></div>' +
        (prefill ? '<p style="font-size:.85rem;color:var(--ink-2);margin-top:.5rem">' + tr('tools.usingRecord', { values: Number(prefill.weightKg) + tr('tools.kg') +
          (prefill.heightCm ? ' · ' + Number(prefill.heightCm) + tr('tools.cm') : '') + (prefill.age ? ' · ' + Number(prefill.age) + tr('tools.years') : '') +
          (prefill.bodyFatPct ? ' · ' + Number(prefill.bodyFatPct) + tr('tools.bodyFatSuffix') : ' ' + tr('tools.noBodyFat')) }) + '</p>' : '') +
        '</div>';
      var cards = {
        'bmr-katch': '<div class="card"><h3>' + tr('nav.bmrKatch') + '</h3>' +
          '<p style="font-size:.86rem;color:var(--ink-2);margin:.3rem 0 .7rem">' + tr('tools.needsBodyFat') + '</p>' +
          '<div class="grid c2" style="gap:.7rem">' + input('tk-weight', tr('tools.weightKg'), weight) + input('tk-fat', tr('tools.bodyFatPercent'), bodyFat) + '</div>' +
          '<button class="btn primary" style="margin-top:.7rem" data-tool-run="bmr-katch">' + tr('tools.calculate') + '</button>' +
          '<div class="tool-out" id="tool-out-bmr-katch"></div></div>',
        'bmr-mifflin': '<div class="card"><h3>' + tr('nav.bmrMifflin') + '</h3>' +
          '<p style="font-size:.86rem;color:var(--ink-2);margin:.3rem 0 .7rem">' + tr('tools.mifflinHint') + '</p>' +
          '<div class="grid c2" style="gap:.7rem">' + input('tm-weight', tr('tools.weightKg'), weight) + input('tm-height', tr('welcomeForm.heightCm'), height) +
          input('tm-age', tr('tools.age'), age) + '<div><label class="field" for="tm-sex">' + tr('tools.sex') + '</label><select class="input" id="tm-sex">' +
          '<option value="m">' + tr('tools.male') + '</option><option value="f">' + tr('tools.female') + '</option></select></div></div>' +
          '<button class="btn primary" style="margin-top:.7rem" data-tool-run="bmr-mifflin">' + tr('tools.calculate') + '</button>' +
          '<div class="tool-out" id="tool-out-bmr-mifflin"></div></div>',
        macros: '<div class="card"><h3>' + tr('nav.macroDistribution') + '</h3>' +
          '<p style="font-size:.86rem;color:var(--ink-2);margin:.3rem 0 .7rem">' + tr('tools.macrosHint') + '</p>' +
          '<div class="grid c2" style="gap:.7rem">' + input('tc-kcal', tr('tools.caloriesADay'), '') + input('tc-p', tr('tools.proteinPercent'), '40') +
          input('tc-c', tr('tools.carbsPercent'), '30') + input('tc-f', tr('tools.fatPercent'), '30') + '</div>' +
          '<button class="btn primary" style="margin-top:.7rem" data-tool-run="macros">' + tr('tools.calculate') + '</button>' +
          '<div class="tool-out" id="tool-out-macros"></div></div>',
        water: '<div class="card"><h3>' + tr('nav.waterIntake') + '</h3>' +
          '<p style="font-size:.86rem;color:var(--ink-2);margin:.3rem 0 .7rem">' + tr('tools.waterHint') + '</p>' +
          '<div class="grid c2" style="gap:.7rem">' + input('tw-weight', tr('tools.weightKg'), weight) + input('tw-hours', tr('tools.trainingHours'), '0') +
          '<div><label class="field" for="tw-sex">' + tr('tools.sex') + '</label><select class="input" id="tw-sex"><option value="m">' + tr('tools.male') + '</option><option value="f">' + tr('tools.female') + '</option></select></div></div>' +
          '<button class="btn primary" style="margin-top:.7rem" data-tool-run="water">' + tr('tools.calculate') + '</button>' +
          '<div class="tool-out" id="tool-out-water"></div></div>'
      };
      return '<div class="tools-page"><div class="page-head"><div><h1>' + tr('nav.tools') + '</h1>' +
        '<p class="sub">' + tr('tools.intro') + '</p></div></div>' +
        clientPicker + '<div class="grid c2" style="gap:1rem">' + (cards[active] || cards['bmr-katch']) + '</div></div>';
    }

    function toolResultHtml(result) {
      if (!result) return '';
      if (!result.ok) {
        return '<div style="margin-top:.8rem;background:var(--red-soft);border-radius:10px;padding:.7rem .9rem;font-size:.88rem">' + esc(result.reason || tr('tools.couldNotWorkOut')) + '</div>';
      }
      // Each tool's answer is read the way a coach reads it: grams for macros,
      // litres for water.
      function part(key, value) {
        if (/G$/.test(key)) return '<strong>' + esc(String(value)) + ' g</strong> ' + esc(key.replace(/G$/, '').toLowerCase());
        if (key === 'litres') return '<strong>' + esc(String(value)) + ' L</strong>';
        if (key === 'ml') return '<strong>' + esc(String(value)) + ' ml</strong>';
        return '<strong>' + esc(String(value)) + '</strong> ' + esc(key);
      }
      var head = result.value && typeof result.value === 'object'
        ? Object.keys(result.value).map(function (k) { return part(k, result.value[k]); }).join(' · ')
        : '<strong style="font-size:1.3rem">' + esc(String(result.value)) + '</strong> ' + esc(result.unit || '');
      return '<div style="margin-top:.9rem;background:var(--surface-2);border-radius:10px;padding:.8rem .95rem">' +
        '<div>' + head + '</div>' +
        (result.method ? '<div style="font-size:.82rem;color:var(--ink-3);margin-top:.2rem">' + tr('tools.used', { method: esc(result.method) }) + '</div>' : '') +
        '<div style="margin-top:.6rem;font-size:.85rem"><strong>' + tr('tools.working') + '</strong>' +
        (result.working || []).map(function (line) { return '<div style="color:var(--ink-2)">' + esc(line) + '</div>'; }).join('') + '</div>' +
        '<div style="margin-top:.6rem;font-size:.8rem;color:var(--ink-3)">' + tr('tools.formula', { formula: esc(result.formula || '') }) + '<br />' + tr('tools.source', { source: esc(result.source || '') }) + '</div>' +
        '</div>';
    }
