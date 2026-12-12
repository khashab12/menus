    var MEMBER_NAV = [
      { g: 'MAIN', links: [
        { id: 'home', t: 'Home page', i: 'home' },
        { id: 'features', t: 'Features', i: 'spark' }
      ]},
      { g: 'TRAINING', links: [
        { id: 'workout', t: 'Workout Dashboard', i: 'dumbbell' },
        { id: 'programs', t: 'Workout Programs', i: 'grid' },
        { id: 'builder', t: 'Workout Builder', i: 'gear' },
        { id: 'videos', t: 'Exercise Videos', i: 'play' }
      ]},
      { g: 'NUTRITION', links: [
        { id: 'diet', t: 'Diet Dashboard', i: 'food' },
        { id: 'add-diet', t: 'Add Diet Entry', i: 'food' },
        { id: 'mealplans', t: 'Meal Plans', i: 'calendar' },
        { id: 'recipes', t: 'Recipes', i: 'food' },
        { id: 'alternatives', t: 'Food Alternatives', i: 'swap' }
      ]},
      { g: 'TRACKING', links: [
        { id: 'weight', t: 'Weight Tracker', i: 'chart' },
        { id: 'water', t: 'Water Tracker', i: 'drop' },
        { id: 'sleep', t: 'Sleep Analysis', i: 'moon' },
        { id: 'activity', t: 'Activity & Steps', i: 'steps' },
        { id: 'progress', t: 'Progress', i: 'chart' }
      ]},
      { g: 'TOOLS', links: [
        { id: 'insights', t: 'Progress Insights', i: 'spark' },
        { id: 'scanner', t: 'Nutrition Scanner', i: 'scan' },
        { id: 'physique', t: 'Physique Analyzer', i: 'body' },
        { id: 'bio-age', t: 'Biological Age', i: 'clock' }
      ]},
      { g: 'TESTS & CALCULATORS', links: [
        { id: 'strength', t: 'Strength Test', i: 'dumbbell' },
        { id: 'endurance', t: 'Endurance Test', i: 'follow' },
        { id: 'mobility', t: 'Mobility Test', i: 'body' },
        { id: 'water-calc', t: 'Water Intake Calculator', i: 'calc' },
        { id: 'bmr', t: 'BMR Calculator', i: 'calc' },
        { id: 'mifflin', t: 'Mifflin Calc', i: 'calc' }
      ]},
      { g: 'ACCOUNT', links: [
        { id: 'messages', t: 'Messages', i: 'chat' },
        { id: 'subscription', t: 'Subscription & Payments', i: 'card' },
        { id: 'quizzes', t: 'Quizzes', i: 'quiz' }
      ]}
    ];

    // From the admin "Open the app" preview, show the demo member's template.
    function memberTemplate() {
      return SettingsStore.templateForClient(S.fromAdmin || !S.userEmail ? MEMBER_EMAIL : S.userEmail);
    }
    function memberHiddenPages() { return SettingsStore.hiddenMemberPages(memberTemplate()); }

    function memberSidebar() {
      var hidden = memberHiddenPages();
      var html = '<aside class="member-nav">' +
        '<div class="brand" style="padding:1.1rem 1.1rem .4rem"><div class="brand-mark">ZF</div><div><div class="brand-name" style="font-size:1.08rem">ZF Coaching</div><div class="brand-sub">Member app</div></div></div>' +
        '<nav class="side-nav" style="margin-top:.4rem">';
      MEMBER_NAV.forEach(function (navGroup) {
        html += '<div class="side-group"><h4>' + navGroup.g + '</h4>';
        navGroup.links.forEach(function (navItem) {
          if (hidden[navItem.id]) return;
          html += '<button class="side-link' + (S.memberPage === navItem.id ? ' active' : '') + '" data-member="' + navItem.id + '">' + ic(navItem.i) + '<span>' + navItem.t + '</span></button>';
        });
        html += '</div>';
      });
      html += '</nav>' +
        '<div class="side-user"><div class="avatar blue">M</div><div style="min-width:0"><div class="nm">Member</div><div class="rl">' + MEMBER_EMAIL + '</div></div>' +
        '<button class="btn ghost sm" data-logout title="Sign out" style="margin-left:auto">' + I.logout + '</button></div></aside>';
      return html;
    }

    function renderMember() {
      var back = S.fromAdmin ? '<button class="btn" data-back-admin style="margin-bottom:1rem">← Back to Admin console</button>' : '';
      app.innerHTML = '<div class="shell">' + memberSidebar() +
        '<div class="main"><div class="topbar"><button class="btn ghost sm" data-menu="member" aria-label="Open menu">' + I.menu + '</button><strong>ZF Coaching</strong></div>' +
        '<div class="content">' + back + memberContent(S.memberPage) + '</div></div></div>' +
        '<nav class="member-tabbar">' +
          tabBtn('home', 'home', 'Home') + tabBtn('workout', 'dumbbell', 'Workout') + tabBtn('diet', 'food', 'Diet') + tabBtn('recipes', 'food', 'Recipes') +
          '<button data-menu="member">' + I.menu + '<span>More</span></button></nav>' +
        '<a class="wa-float" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + '<span>Chat on WhatsApp<small>Tap to chat with the team</small></span></a>' +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div>';
      bindMemberShell();
      bindMemberPage();
    }
    function tabBtn(id, icon, label) {
      if (memberHiddenPages()[id]) return '';
      return '<button class="' + (S.memberPage === id ? 'active' : '') + '" data-member="' + id + '">' + ic(icon) + '<span>' + label + '</span></button>';
    }
    function bindMemberShell() {
      document.querySelectorAll('[data-member]').forEach(function (link) {
        link.addEventListener('click', function () { S.memberPage = link.getAttribute('data-member'); closeDrawers(); renderMember(); window.scrollTo(0, 0); });
      });
      document.querySelectorAll('[data-logout]').forEach(function (button) { button.addEventListener('click', renderLogin); });
      document.querySelectorAll('[data-menu]').forEach(function (button) { button.addEventListener('click', function () { openDrawer('member'); }); });
      var sc = document.querySelector('[data-scrim]');
      if (sc) sc.addEventListener('click', closeDrawers);
      var back = document.querySelector('[data-back-admin]');
      if (back) back.addEventListener('click', function () { S.role = 'admin'; S.fromAdmin = false; S.adminPage = 'openapp'; renderAdmin(); window.scrollTo(0, 0); });
    }

    function mHead(title, sub) { return '<div class="page-head"><div><h1>' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>'; }
    function ringCard(title, big, small, pct) {
      return '<div class="card" style="text-align:center"><div style="font-weight:700;color:var(--ink-2);font-size:.88rem">' + title + '</div>' +
      '<div style="font-size:2rem;font-weight:800;margin:.4rem 0 .1rem">' + big + '</div><div style="color:var(--ink-3);font-size:.85rem">' + small + '</div>' +
      '<div class="progress-track" style="margin-top:.8rem"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>';
    }

    function memberContent(id) {
      if (memberHiddenPages()[id]) return mHead(esc((MEMBER_PAGES.filter(function (memberPage) { return memberPage.id === id; })[0] || { t: '' }).t)) + '<div class="card"><p style="color:var(--ink-2)">' + TH('member.pageOff') + '</p></div>';
      switch (id) {
        case 'home': return mHome();
        case 'features': return mFeatures();
        case 'workout': return mWorkout();
        case 'diet': return mDiet();
        case 'add-diet': return mAddDiet();
        case 'sleep': return mSleep();
        case 'weight': return mWeight();
        case 'water': return mWater();
        case 'activity': return mActivity();
        case 'insights': return mInsights();
        case 'scanner': return mScanner();
        case 'physique': return mPhysique();
        case 'alternatives': return mAlternatives();
        case 'bio-age': return mBioAge();
        case 'strength': return mStrength();
        case 'endurance': return mEndurance();
        case 'mobility': return mMobility();
        case 'water-calc': return mWaterCalc();
        case 'bmr': return mCalc('bmr');
        case 'mifflin': return mCalc('mifflin');
        case 'recipes': return mRecipes();
        case 'videos': return mVideos();
        case 'programs': return mPrograms();
        case 'builder': return mBuilder();
        case 'mealplans': return mMealPlans();
        case 'progress': return mProgress();
        case 'messages': return mMessages();
        case 'subscription': return mSubscription();
        case 'quizzes': return mQuizzes();
        default: return mHome();
      }
    }

    function mHome() {
      return mHead('Home page', 'Good morning — here is your day at a glance.') +
      '<div class="grid c4">' +
        ringCard('Calories today', '1,240', 'of 2,200 kcal goal', 56) +
        ringCard('Water', '1.25 L', 'of 2.8 L goal', 45) +
        ringCard('Steps', '7,842', 'of 10,000 goal', 78) +
        ringCard('Current weight', '86.4 kg', 'Goal 80 kg · −3.6 kg so far', 60) +
      '</div>' +
      '<div class="grid c2" style="margin-top:1rem">' +
        '<div class="card"><h3>Today\'s workout</h3><p style="color:var(--ink-2);margin:.4rem 0 1rem">Push Day — Chest, Shoulders &amp; Triceps · 6 exercises · ~55 min</p>' +
        '<div class="progress-track"><div class="progress-fill" style="width:33%"></div></div><p style="font-size:.83rem;color:var(--ink-3);margin:.5rem 0 1rem">2 of 6 exercises done</p>' +
        '<button class="btn primary" data-member="workout">Continue workout</button></div>' +
        '<div class="card"><h3>Today\'s meals</h3>' +
          S.meals.map(function (meal) { return '<div class="kv"><span>' + esc(meal.name) + '</span><b>' + meal.kcal + ' kcal</b></div>'; }).join('') +
        '<button class="btn" style="margin-top:1rem" data-member="add-diet">+ Add Diet Entry</button></div>' +
      '</div>' +
      '<div class="section-label">QUICK ACCESS</div><div class="app-grid">' +
        ['recipes', 'strength', 'scanner', 'weight', 'water', 'quizzes'].map(function (pid) {
          var memberPage = MEMBER_PAGES.filter(function (candidate) { return candidate.id === pid; })[0] || { t: pid, d: '' };
          if (pid === 'recipes') memberPage = { t: 'Recipes', d: '2,000+ recipes database' };
          if (pid === 'quizzes') memberPage = { t: 'Quizzes', d: 'Weekly check-in quiz' };
          return '<button class="app-tile" data-member="' + pid + '"><span class="icon-tile">' + ic('spark') + '</span><span>' + memberPage.t + '</span><small>' + esc(memberPage.d) + '</small></button>';
        }).join('') + '</div>';
    }

    // effectiveFeatures(..., 'member') already drops trainer-only features such as Documents.
    function mFeatures() {
      var tpl = memberTemplate();
      var eff = SettingsStore.effectiveFeatures(tpl, 'member');
      // Titled groups keep their own section; untitled (headless) ones join Others.
      var sections = [], others = { termKey: 'group.others', items: [] };
      SettingsStore.catalog().featureGroups.forEach(function (featureGroup) {
        if (featureGroup.headless || featureGroup.id === 'others') others.items = others.items.concat(featureGroup.items);
        else sections.push(featureGroup);
      });
      sections.push(others);
      var groups = sections.map(function (featureGroup) {
        var enabledFeatures = featureGroup.items.filter(function (feature) { return eff[feature.id]; });
        if (!enabledFeatures.length) return '';
        return '<div class="section-label">' + TH(featureGroup.termKey).toUpperCase() + '</div><div class="grid c3">' + enabledFeatures.map(function (feature) {
          var descKey = feature.custom ? 'feat.custom.desc' : feature.termKey + '.desc';
          return '<div class="card"><span class="icon-tile" style="margin-bottom:.7rem">' + ic('check') + '</span><h3>' + TH(feature.termKey) + '</h3>' +
            '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.3rem">' + TH(descKey) + '</p></div>';
        }).join('') + '</div>';
      }).join('');
      var metrics = SettingsStore.catalog().metrics;
      var highlights = tpl.highlights.map(function (id) {
        var metric = metrics.filter(function (candidate) { return candidate.id === id; })[0];
        return metric ? '<span class="chip on">' + TH(metric.termKey) + '</span>' : '';
      }).join('');
      return mHead(TH('member.featuresTitle'), TH('member.featuresSub')) +
        (highlights ? '<div class="card"><h3 style="margin-bottom:.6rem">' + TH('member.highlights') + '</h3><div class="chip-row">' + highlights + '</div></div>' : '') +
        (groups || '<div class="card"><p style="color:var(--ink-2)">' + TH('member.featuresEmpty') + '</p></div>');
    }

    function mWorkout() {
      var ex = [
        ['Barbell Bench Press', '4 sets × 8 reps · 60 kg', true],
        ['Incline Dumbbell Press', '3 sets × 10 reps · 24 kg', true],
        ['Overhead Shoulder Press', '3 sets × 10 reps · 20 kg', false],
        ['Cable Lateral Raise', '3 sets × 14 reps · 7.5 kg', false],
        ['Triceps Pushdown', '3 sets × 12 reps · 27.5 kg', false],
        ['Incline Push-ups', '2 sets × 15 reps · bodyweight', false]
      ];
      return mHead('Workout Dashboard', 'Push / Pull / Legs — Week 6 of 12') +
      '<div class="grid c3">' +
        statCard('Workouts this week', '3 of 5', 'Keep the streak going') +
        statCard('Total volume', '18,240 kg', 'Lifted this week') +
        statCard('Program progress', '50%', 'Week 6 of 12') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">Today — Push Day</h3>' +
      ex.map(function (exercise) {
        return '<div class="kv"><span>' + (exercise[2] ? '✓ ' : '') + exercise[0] + '<br /><small style="color:var(--ink-3)">' + exercise[1] + '</small></span>' + (exercise[2] ? '<span class="badge green">Done</span>' : '<button class="btn sm" data-act-m="ex-done">Mark done</button>') + '</div>';
      }).join('') +
      '<div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap"><button class="btn primary" data-act-m="finish-wo">Finish workout</button><button class="btn" data-member="videos">Watch exercise videos</button></div></div>';
    }

    function mealRows() {
      return S.meals.map(function (meal) {
        return '<div class="kv"><span>' + esc(meal.name) + '<br /><small style="color:var(--ink-3)">P ' + meal.p + 'g · C ' + meal.c + 'g · F ' + meal.f + 'g</small></span><b>' + meal.kcal + ' kcal</b></div>';
      }).join('');
    }
    function mDiet() {
      var tot = S.meals.reduce(function (total, meal) { return total + meal.kcal; }, 0);
      // Macros is the one feature that does not remove a page: off hides only the macro targets.
      var macrosOn = SettingsStore.effectiveFeatures(memberTemplate(), 'member').macros;
      return mHead('Diet Dashboard', 'Fat Loss plan — 2,200 kcal target') +
      '<div class="grid c4">' +
        ringCard('Calories', String(tot), 'of 2,200 kcal', Math.round(tot / 22)) +
        (macrosOn ? '<div class="card"><div class="grid c3" style="gap:.4rem">' +
          '<div class="macro"><div class="v">84g</div><div class="l">Protein / 165g</div></div>' +
          '<div class="macro"><div class="v">96g</div><div class="l">Carbs / 220g</div></div>' +
          '<div class="macro"><div class="v">31g</div><div class="l">Fat / 73g</div></div></div>' +
          '<div class="progress-track" style="margin-top:.9rem"><div class="progress-fill" style="width:44%"></div></div><p style="text-align:center;color:var(--ink-3);font-size:.82rem;margin-top:.4rem">Macros progress today</p></div>' : '') +
        ringCard('Meals logged', String(S.meals.length), 'of 4 planned meals', S.meals.length * 25) +
        ringCard('Water', '1.25 L', 'of 2.8 L goal', 45) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.4rem">Today\'s meals</h3>' + mealRows() +
      '<button class="btn primary" style="margin-top:1rem" data-member="add-diet">+ Add Diet Entry</button> ' +
      '<button class="btn" data-member="recipes">Browse recipes</button></div>';
    }

    function mAddDiet() {
      var recipeOptions = RECIPES.map(function (recipe) { return '<option value="' + esc(recipe.n) + '">' + esc(recipe.n) + ' — ' + recipe.kcal + ' kcal</option>'; }).join('');
      return mHead('Add Diet Entry', 'Log a meal from the recipes database.') +
      '<div class="card" style="max-width:640px"><form id="diet-form" style="display:grid;gap:.9rem">' +
      '<div><label class="field">Meal</label><select class="input" id="de-meal"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></div>' +
      '<div><label class="field">Recipe</label><select class="input" id="de-recipe">' + recipeOptions + '</select></div>' +
      '<div><label class="field">Or type a food</label><input class="input" id="de-custom" placeholder="e.g. Grilled chicken sandwich" /></div>' +
      '<div><label class="field">Portion (grams)</label><input class="input" id="de-grams" type="number" value="100" min="1" /></div>' +
      '<button class="btn primary" type="submit">Add entry</button></form></div>' +
      '<div class="card" style="margin-top:1rem;max-width:640px"><h3 style="margin-bottom:.4rem">Logged today</h3>' + mealRows() + '</div>';
    }

    function mSleep() {
      return mHead('Sleep Analysis', 'Last night and your 7-day pattern.') +
      '<div class="grid c3">' +
        ringCard('Sleep duration', '7h 12m', 'Goal 8h', 90) +
        ringCard('Sleep score', '82', 'Good', 82) +
        ringCard('Deep sleep', '1h 24m', '19% of the night', 64) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.6rem">Sleep stages</h3>' +
        [['Awake', '18 min', 6], ['REM', '1h 38m', 23], ['Light', '4h 10m', 58], ['Deep', '1h 24m', 19]].map(function (stage) {
          return '<div class="kv"><span>' + stage[0] + '</span><b>' + stage[1] + '</b></div><div class="progress-track" style="margin-bottom:.4rem"><div class="progress-fill" style="width:' + stage[2] + '%"></div></div>';
        }).join('') +
      '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">Your sleep score improved 6 points this week. Keep the same bedtime to protect recovery.</p></div>';
    }

    function mWeight() {
      var pts = '0,78 40,74 80,75 120,68 160,64 200,60 240,55 280,50 320,46 360,42';
      return mHead('Weight Tracker', 'Your weight log and progress chart.') +
      '<div class="grid c3">' +
        statCard('Current weight', '86.4 kg', 'Updated today') +
        statCard('Change (8 weeks)', '−3.6 kg', 'On track') +
        statCard('Goal', '80 kg', '6.4 kg to go', 'amber') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.8rem">Last 10 weeks</h3>' +
      '<svg viewBox="0 0 360 100" style="width:100%;height:auto" role="img" aria-label="Weight progress chart from 90 to 86.4 kilograms">' +
      '<line x1="0" y1="90" x2="360" y2="90" stroke="var(--line)" /><polyline points="' + pts + '" fill="none" stroke="var(--green)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />' +
      '<circle cx="360" cy="42" r="4" fill="var(--green)" /></svg>' +
      '<div class="kv"><span>Week 1</span><b>90.0 kg</b></div><div class="kv"><span>Week 5</span><b>88.1 kg</b></div><div class="kv"><span>Today</span><b>86.4 kg</b></div>' +
      '<form id="weight-form" style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap"><input class="input" id="w-val" type="number" step="0.1" placeholder="Add today\'s weight (kg)" style="flex:1;min-width:200px" /><button class="btn primary" type="submit">Log weight</button></form></div>';
    }

    function mWater() {
      var pct = Math.min(100, Math.round(S.waterMl / 2800 * 100));
      return mHead('Water Tracker', 'Stay hydrated through the day.') +
      '<div class="card" style="max-width:560px;text-align:center"><div style="font-size:2.2rem;font-weight:800">' + (S.waterMl / 1000).toFixed(2) + ' L</div>' +
      '<p style="color:var(--ink-2)">of 2.8 L daily goal · ' + pct + '%</p>' +
      '<div class="progress-track" style="margin:1rem 0"><div class="progress-fill" style="width:' + pct + '%;background:var(--blue)"></div></div>' +
      '<div style="display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn" data-act-m="water" data-ml="250">+ 250 ml glass</button>' +
      '<button class="btn" data-act-m="water" data-ml="500">+ 500 ml bottle</button>' +
      '<button class="btn" data-act-m="water-reset">Reset</button></div>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:1rem">Not sure about your goal? Use the <a href="#" data-member="water-calc">Water Intake Calculator</a>.</p></div>';
    }

    function mActivity() {
      return mHead('Activity & Steps', 'Your daily movement outside workouts.') +
      '<div class="grid c3">' +
        ringCard('Steps today', '7,842', 'of 10,000 goal', 78) +
        ringCard('Distance', '5.6 km', 'Walking + running', 62) +
        ringCard('Active minutes', '64 min', 'of 90 min goal', 71) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">This week</h3>' +
      [['Mon', 9200], ['Tue', 8100], ['Wed', 10450], ['Thu', 6980], ['Fri', 11230], ['Sat', 8740], ['Sun', 7842]].map(function (day) {
        return '<div class="kv"><span>' + day[0] + '</span><b>' + day[1].toLocaleString() + ' steps</b></div><div class="progress-track" style="margin-bottom:.35rem"><div class="progress-fill" style="width:' + Math.round(day[1] / 120) + '%"></div></div>';
      }).join('') + '</div>';
    }

    function mInsights() {
      return mHead('Progress Insights', 'Insights from your workouts, diet and trackers.') +
      '<div class="grid c2">' +
      '<div class="card"><h3>Progress insight</h3><p style="color:var(--ink-2);margin-top:.4rem">Your weight is dropping at 0.45 kg per week — right inside the healthy range for your plan. Protein intake is 12% below target on training days, which may slow muscle retention.</p></div>' +
      '<div class="card"><h3>Recommendation</h3><p style="color:var(--ink-2);margin-top:.4rem">Add one protein snack (30g protein) after each workout and keep calories unchanged. Your next strength test is due in 5 days.</p>' +
      '<button class="btn" style="margin-top:.9rem" data-member="strength">Open Strength Test</button></div></div>';
    }

    function mScanner() {
      return mHead('Nutrition Scanner', 'Point your camera at any food to estimate calories and macros.') +
      '<div class="card" style="max-width:640px"><div class="video-frame" style="aspect-ratio:4/3"><div><span style="display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--green);color:#fff">' + ic('scan') + '</span>' +
      '<div style="font-weight:700;margin-top:.7rem">Camera scanner</div><div style="font-size:.85rem;opacity:.75">Align your food inside the frame</div></div></div>' +
      '<button class="btn primary" style="width:100%;margin-top:1rem" data-act-m="scan-run">Scan this meal</button>' +
      '<div id="scan-result"></div></div>';
    }

    function mPhysique() {
      return mHead('Physique Analyzer', 'Estimate body composition from progress photos.') +
      '<div class="grid c3">' +
        statCard('Body fat estimate', '18.5%', 'From your latest photos') +
        statCard('Muscle mass trend', '+0.8 kg', 'Last 8 weeks') +
        statCard('Posture score', '86 / 100', 'Good alignment') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3>How it works</h3><p style="color:var(--ink-2);margin-top:.4rem">Upload front, side and back photos in good light. The analyzer estimates body fat percentage and tracks visible changes between check-ins. Estimates are a guide — your coach confirms them at your monthly assessment.</p>' +
      '<button class="btn" style="margin-top:.9rem" data-act-m="physique-upload">Upload photos</button></div>';
    }

    function mAlternatives() {
      var rows = [['White rice (200g)', 'Quinoa (200g)', '−40 kcal · +6g protein'], ['Fizzy drink (330ml)', 'Sparkling water + lemon', '−140 kcal · no sugar'], ['Fried chicken', 'Grilled chicken breast', '−180 kcal · −14g fat'], ['White bread toast', 'Whole wheat toast', '+3g fiber'], ['Full-fat cheese', 'Cottage cheese', '−90 kcal · +8g protein'], ['Chocolate bar', 'Protein smoothie', '−60 kcal · +25g protein']];
      return mHead('Food Alternatives', 'Swap any food for a better option without changing your plan.') +
      '<div class="card">' + rows.map(function (row) {
        return '<div class="follow-row"><div style="flex:1;min-width:200px"><strong>' + row[0] + '</strong><div style="color:var(--ink-2);font-size:.88rem">Try instead: <strong>' + row[1] + '</strong></div></div><span class="badge green">' + row[2] + '</span></div>';
      }).join('') + '</div>';
    }

    function mBioAge() {
      return mHead('Biological Age', 'How your body age compares to your real age.') +
      '<div class="grid c3">' +
        statCard('Chronological age', '32 years', 'Your real age') +
        statCard('Biological age', '29 years', '3 years younger', 'green-dark') +
        statCard('Biggest factor', 'Sleep', 'Improve sleep to gain another year', 'amber') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">What shapes your score</h3>' +
      [['Cardio fitness (VO₂ max)', 'Above average', 78], ['Strength level', 'Good', 70], ['Sleep quality', 'Needs work', 45], ['Body composition', 'Good', 72], ['Daily activity', 'Above average', 80]].map(function (f) {
        return '<div class="kv"><span>' + f[0] + '</span><b>' + f[1] + '</b></div><div class="progress-track" style="margin-bottom:.35rem"><div class="progress-fill" style="width:' + f[2] + '%"></div></div>';
      }).join('') + '</div>';
    }
