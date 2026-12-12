    function pagePrograms() {
      var banner = S.hideProgBanner ? '' :
        '<div class="card" style="margin-bottom:1rem;display:flex;flex-wrap:wrap;gap:.8rem;align-items:center">' +
        '<div style="flex:1;min-width:240px"><strong>Program Templates</strong>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.25rem">Save time by exploring pre-built program templates curated by ZF Coaching.</p></div>' +
        '<button class="btn" data-act="prog-templates">Explore Templates</button>' +
        '<button class="btn ghost sm" data-act="hide-banner">Hide Banner</button></div>';
      return '<div class="page-head"><div><h1>Workout Programs</h1><p class="sub">Program Library — the training programs you assign to members. Open a program to see its weeks, days and exercises.</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="exercises">' + ic('dumbbell') + ' Exercise Library</button></div>' +
        banner +
        '<div class="card" style="margin-bottom:1rem"><div class="filter-row">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="prog-q" type="text" placeholder="Search by keyword or name" value="' + esc(S.progQ || '') + '" /></div>' +
          '<span style="flex:1"></span>' +
          '<button class="btn primary" data-act="create-program">' + ic('plus') + ' Add New Program</button>' +
        '</div></div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="prog-tbody" aria-label="Select all programs" /></th><th>Program (' + PROGRAMS.length + ')</th><th>Tags</th><th>Days / week</th><th>Members</th><th>Weeks</th><th class="col-actions">…</th>' +
        '</tr></thead><tbody id="prog-tbody">' + progRowsHtml() + '</tbody></table></div>' +
        '<p id="prog-count" style="color:var(--ink-3);font-size:.83rem;margin-top:.7rem">' + progCountText() + '</p>';
    }

    function pageProgram() {
      var program = PROGRAMS[S.programIdx];
      if (!program) return pagePrograms();
      var weekBtns = '';
      for (var week = 1; week <= Math.min(program.weeks, 12); week++) weekBtns += '<button class="' + (S.progWeek === week ? 'on' : '') + '" data-act="prog-week" data-v="' + week + '">Week ' + week + '</button>';
      var days = program.days.length ? program.days.map(function (day) {
        return '<div class="card"><h3 style="margin-bottom:.5rem">' + esc(day.n) + '</h3>' +
          day.ex.map(function (exercise) {
            return '<div class="kv"><span>' + esc(exercise[0]) + '</span><span><b>' + esc(exercise[1]) + '</b> · rest ' + esc(exercise[2]) + '</span></div>';
          }).join('') + '</div>';
      }).join('') : '<div class="card"><p style="color:var(--ink-2)">No training days yet. Add days and exercises from the Exercise Library.</p></div>';
      return '<button class="btn ghost sm" data-admin="programs" style="margin-bottom:1rem;padding-left:0">← Back to Workout Programs</button>' +
      '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><h1 style="font-size:1.4rem;flex:1;min-width:200px">' + esc(program.n) + '</h1>' +
        '<span class="badge purple">' + esc(program.level) + '</span><span class="badge grey">' + program.weeks + ' weeks</span><span class="badge grey">' + program.dpw + ' days / week</span><span class="badge green">' + program.members + ' members</span></div>' +
        '<p style="color:var(--ink-2);font-size:.92rem;margin-top:.55rem">' + esc(program.desc) + '</p>' +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem"><button class="btn primary sm" data-admin="users">Assign to a member</button>' +
        '<button class="btn sm" data-admin="exercises">Open Exercise Library</button></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:.7rem;align-items:center;margin-bottom:1rem"><span class="seg" role="group" aria-label="Program week">' + weekBtns + '</span>' +
      '<span style="color:var(--ink-3);font-size:.85rem">Week ' + S.progWeek + ' of ' + program.weeks + ' — the same split runs every week; loads progress week by week.</span></div>' +
      '<div class="grid c2">' + days + '</div>';
    }


    function pageExercises() {
      var muscles = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];
      return '<div class="page-head"><div><h1>Exercise Library</h1><p class="sub">Workout Library — every exercise used in your programs, with its video and instructions.</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="programs">' + ic('layers') + ' Workout Programs</button></div>' +
        '<div class="card" style="margin-bottom:1rem"><div class="filter-row"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="ex-q" type="text" placeholder="Search exercises..." value="' + esc(S.exQ) + '" /></div>' +
        '<span style="flex:1"></span>' +
        '<button class="btn primary" data-act="create-exercise">' + ic('plus') + ' Add exercise</button>' +
        '</div><div class="chip-row" style="margin-top:.8rem">' +
        muscles.map(function (muscle) { return '<button class="chip' + (S.exMuscle === muscle ? ' on' : '') + '" data-exmuscle="' + muscle + '">' + muscle + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="ex-tbody" aria-label="Select all exercises" /></th><th>Exercise (' + EXERCISES_LIB.length + ')</th><th>Tags</th><th>Equipment</th><th>Level</th><th>Video</th><th class="col-actions">…</th>' +
        '</tr></thead><tbody id="ex-tbody">' + exRowsHtml() + '</tbody></table></div>' +
        '<p id="ex-count" style="color:var(--ink-3);font-size:.83rem;margin-top:.7rem">' + exCountText() + '</p>';
    }

    function exModal(i) {
      var exercise = EXERCISES_LIB[i]; if (!exercise) return;
      openModal(modalHead(esc(exercise.n)) +
      '<div class="video-frame"><div><button class="play" id="ex-play" aria-label="Play video for ' + esc(exercise.n) + '">' + I.play + '</button>' +
      '<div style="font-weight:700">' + esc(exercise.n) + '</div><div style="font-size:.83rem;opacity:.75">' + esc(exercise.src) + '</div></div></div>' +
      '<div style="margin-top:1rem"><div class="kv"><span>Muscle group</span><b>' + esc(exercise.muscle) + '</b></div>' +
      '<div class="kv"><span>Equipment</span><b>' + esc(exercise.equip) + '</b></div>' +
      '<div class="kv"><span>Level</span><b>' + esc(exercise.level) + '</b></div></div>' +
      '<h3 style="margin-top:1.1rem;margin-bottom:.4rem">How to do it</h3>' +
      '<ol style="margin:0 0 0 1.2rem;padding:0;color:var(--ink-2);font-size:.92rem;line-height:1.6">' +
      exercise.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join('') + '</ol>' +
      '<button class="btn primary" style="width:100%;margin-top:1.2rem" data-close>Done</button>');
      var pb = document.getElementById('ex-play');
      if (pb) pb.addEventListener('click', function () { toast('Exercise video is loading…'); });
    }

    function createProgramModal() {
      openModal(modalHead('Create Program') +
      '<form id="cp-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Program name</label><input class="input" id="cp-name" required placeholder="e.g. Strength Block A" /></div>' +
        '<div class="grid c3" style="gap:.85rem"><div><label class="field">Level</label><select class="input" id="cp-level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All levels</option></select></div>' +
        '<div><label class="field">Weeks</label><input class="input" id="cp-weeks" type="number" min="1" max="52" value="8" /></div>' +
        '<div><label class="field">Days / week</label><input class="input" id="cp-dpw" type="number" min="1" max="7" value="4" /></div></div>' +
        '<div><label class="field">Description</label><textarea class="input" id="cp-desc" rows="3" placeholder="What is this program for?"></textarea></div>' +
        '<button class="btn primary" type="submit">Create program</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">The program is created empty — open it and add training days with exercises from the Exercise Library, then assign it to members from User Management.</p></form>');
      document.getElementById('cp-form').addEventListener('submit', function (event) {
        event.preventDefault();
        PROGRAMS.unshift({ n: document.getElementById('cp-name').value.trim(), level: document.getElementById('cp-level').value, weeks: parseInt(document.getElementById('cp-weeks').value, 10) || 8, dpw: parseInt(document.getElementById('cp-dpw').value, 10) || 4, members: 0, desc: document.getElementById('cp-desc').value.trim() || 'New program.', days: [] });
        closeModal(); S.adminPage = 'programs'; renderAdmin(); toast('Program created.');
      });
    }

    function progFiltered() {
      var query = (S.progQ || '').toLowerCase();
      return PROGRAMS.map(function (program, i) { return { p: program, i: i }; })
        .filter(function (entry) { return !query || entry.p.n.toLowerCase().indexOf(query) > -1 || entry.p.level.toLowerCase().indexOf(query) > -1; });
    }

    function progCountText() { return countLine(progFiltered().length, PROGRAMS.length, 'programs'); }

    function progRowsHtml() {
      var rows = progFiltered();
      if (!rows.length) return '<tr><td colspan="7" style="text-align:center;color:var(--ink-3);padding:1.4rem">No programs match your search.</td></tr>';
      return rows.map(function (entry) {
        var program = entry.p;
        return '<tr><td data-l="Select"><input type="checkbox" aria-label="Select ' + esc(program.n) + '" /></td>' +
          '<td data-l="Program"><div class="u-name">' + esc(program.n) + '</div><div class="u-mail">' + esc(program.desc) + '</div></td>' +
          '<td data-l="Tags"><span class="badge purple">' + esc(program.level) + '</span></td>' +
          '<td data-l="Days / week">' + program.dpw + ' days</td>' +
          '<td data-l="Members"><span class="badge green">' + program.members + ' members</span></td>' +
          '<td data-l="Weeks">' + program.weeks + ' weeks</td>' +
          '<td class="col-actions" data-l="Actions"><button class="btn primary sm" data-act="view-program" data-i="' + entry.i + '">Open</button></td></tr>';
      }).join('');
    }

    function exFiltered() {
      var query = S.exQ.toLowerCase();
      return EXERCISES_LIB.map(function (exercise, i) { return { e: exercise, i: i }; }).filter(function (entry) {
        return (S.exMuscle === 'All' || entry.e.muscle === S.exMuscle) && (!query || entry.e.n.toLowerCase().indexOf(query) > -1);
      });
    }

    function exCountText() {
      return countLine(exFiltered().length, EXERCISES_LIB.length, 'exercises') + ' · Videos marked “Filmed by ZF Coaching” are your own filmed sessions; the rest are YouTube tutorials.';
    }

    function exRowsHtml() {
      var matches = exFiltered();
      if (!matches.length) return '<tr><td colspan="7" style="text-align:center;color:var(--ink-3);padding:1.4rem">No exercises match your search.</td></tr>';
      return matches.map(function (entry) {
        var exercise = entry.e;
        return '<tr><td data-l="Select"><input type="checkbox" aria-label="Select ' + esc(exercise.n) + '" /></td>' +
          '<td data-l="Exercise"><div class="u-name">' + esc(exercise.n) + '</div><div class="u-mail">' + esc(exercise.src) + '</div></td>' +
          '<td data-l="Tags"><span class="badge purple">' + esc(exercise.muscle) + '</span></td>' +
          '<td data-l="Equipment">' + esc(exercise.equip) + '</td>' +
          '<td data-l="Level"><span class="badge grey">' + esc(exercise.level) + '</span></td>' +
          '<td data-l="Video"><span class="badge blue">' + esc(exercise.src) + '</span></td>' +
          '<td class="col-actions" data-l="Actions"><button class="btn sm" data-act="view-ex" data-i="' + entry.i + '">View</button></td></tr>';
      }).join('');
    }

    function createExerciseModal() {
      var muscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];
      var colors = { Chest: '#2563eb', Back: '#6d28d9', Legs: '#127a49', Shoulders: '#b97d10', Arms: '#b3546e', Core: '#3f7d6b', Cardio: '#d93a3a' };
      openModal(modalHead('Add exercise') +
      '<form id="ce-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Exercise name</label><input class="input" id="ce-name" required placeholder="e.g. Cable Fly" /></div>' +
        '<div class="grid c3" style="gap:.85rem"><div><label class="field">Muscle group</label><select class="input" id="ce-muscle">' + muscles.map(function (muscle) { return '<option>' + muscle + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="field">Equipment</label><input class="input" id="ce-equip" placeholder="e.g. Cable machine" /></div>' +
        '<div><label class="field">Level</label><select class="input" id="ce-level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All levels</option></select></div></div>' +
        '<div><label class="field">Video source</label><select class="input" id="ce-src"><option>Filmed by ZF Coaching</option><option>YouTube</option></select></div>' +
        '<div><label class="field">How to do it (one step per line)</label><textarea class="input" id="ce-steps" rows="3" placeholder="Set up...&#10;Move...&#10;Return slowly..."></textarea></div>' +
        '<button class="btn primary" type="submit">Add exercise</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">Your own filmed exercises carry the “Filmed by ZF Coaching” mark members see in the app; YouTube stays an embed, never a re-upload.</p></form>');
      document.getElementById('ce-form').addEventListener('submit', function (event) {
        event.preventDefault();
        var muscle = document.getElementById('ce-muscle').value;
        var steps = document.getElementById('ce-steps').value.split(/\n/).map(function (step) { return step.trim(); }).filter(Boolean);
        EXERCISES_LIB.unshift({
          n: document.getElementById('ce-name').value.trim(), muscle: muscle,
          equip: document.getElementById('ce-equip').value.trim() || 'Bodyweight',
          level: document.getElementById('ce-level').value,
          src: document.getElementById('ce-src').value,
          col: colors[muscle] || '#2563eb',
          steps: steps.length ? steps : ['Follow the video and keep the movement controlled.']
        });
        closeModal(); S.adminPage = 'exercises'; S.exMuscle = 'All'; S.exQ = ''; renderAdmin(); toast('Exercise added to the library.');
      });
    }
