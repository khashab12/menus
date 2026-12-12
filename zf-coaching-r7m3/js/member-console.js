    var MEMBER_NAV = [
      { g: 'Today', links: [
        { id: 'home', t: 'Today', i: 'home' }
      ]},
      { g: 'Training', links: [
        { id: 'workout', t: 'Workout', i: 'dumbbell' },
        { id: 'programs', t: 'Programs', i: 'grid' },
        { id: 'builder', t: 'Build a workout', i: 'gear' },
        { id: 'videos', t: 'Exercise videos', i: 'play' }
      ]},
      { g: 'Nutrition', links: [
        { id: 'diet', t: 'Diet', i: 'food' },
        { id: 'mealplans', t: 'Meal plans', i: 'calendar' },
        { id: 'recipes', t: 'Recipes', i: 'book' },
        { id: 'alternatives', t: 'Food swaps', i: 'swap' }
      ]},
      { g: 'Progress', links: [
        { id: 'progress', t: 'Progress', i: 'chart' },
        { id: 'weight', t: 'Weight', i: 'chart' },
        { id: 'water', t: 'Water', i: 'drop' },
        { id: 'sleep', t: 'Sleep', i: 'moon' },
        { id: 'activity', t: 'Steps', i: 'steps' }
      ]},
      { g: 'Tests and tools', links: [
        { id: 'strength', t: 'Strength test', i: 'dumbbell' },
        { id: 'endurance', t: 'Endurance test', i: 'follow' },
        { id: 'mobility', t: 'Mobility test', i: 'body' },
        { id: 'bmr', t: 'Calorie calculator', i: 'calc' },
        { id: 'scanner', t: 'Food scanner', i: 'scan' },
        { id: 'physique', t: 'Physique photos', i: 'body' },
        { id: 'bio-age', t: 'Biological age', i: 'clock' }
      ]},
      { g: 'Account', links: [
        { id: 'messages', t: 'Messages', i: 'chat' },
        { id: 'quizzes', t: 'Check-ins', i: 'quiz' },
        { id: 'subscription', t: 'Subscription', i: 'card' }
      ]}
    ];
    // Pages merged into others; old links (and saved feature-page settings) still land somewhere sensible.
    var MEMBER_PAGE_ALIASES = { features: 'home', insights: 'progress', mifflin: 'bmr', 'water-calc': 'water' };

    var TODAY_WORKOUT = [
      ['Barbell Bench Press', '4 × 8 · 60 kg'],
      ['Incline Dumbbell Press', '3 × 10 · 24 kg'],
      ['Overhead Shoulder Press', '3 × 10 · 20 kg'],
      ['Cable Lateral Raise', '3 × 14 · 7.5 kg'],
      ['Triceps Pushdown', '3 × 12 · 27.5 kg'],
      ['Incline Push-ups', '2 × 15 · bodyweight']
    ];
    var DIET_TARGET = { kcal: 2200, p: 165, c: 220, f: 73 };

    // From the admin "Open the app" preview, show the demo member's template.
    function memberTemplate() {
      return SettingsStore.templateForClient(memberEmail());
    }
    function memberEmail() { return S.fromAdmin || !S.userEmail ? MEMBER_EMAIL : S.userEmail; }
    function memberHiddenPages() { return SettingsStore.hiddenMemberPages(memberTemplate()); }

    function memberSidebar() {
      var hidden = memberHiddenPages();
      var html = '<aside class="member-nav">' +
        '<div class="brand"><div class="brand-mark">ZF</div><div><div class="brand-name">ZF Coaching</div><div class="brand-sub">Member</div></div></div>' +
        '<nav class="side-nav">';
      MEMBER_NAV.forEach(function (navGroup) {
        var links = navGroup.links.filter(function (navItem) { return !hidden[navItem.id]; });
        if (!links.length) return;
        html += '<div class="side-group"><h4>' + navGroup.g + '</h4>';
        links.forEach(function (navItem) {
          html += '<button class="side-link' + (S.memberPage === navItem.id ? ' active' : '') + '" data-member="' + navItem.id + '">' + ic(navItem.i) + '<span>' + navItem.t + '</span></button>';
        });
        html += '</div>';
      });
      html += '</nav>' +
        '<div class="side-user"><div class="avatar">M</div><div style="min-width:0"><div class="nm">Member</div><div class="rl">' + esc(memberEmail()) + '</div></div>' +
        '<button class="btn ghost sm" data-logout title="Sign out" aria-label="Sign out" style="margin-left:auto">' + I.logout + '</button></div></aside>';
      return html;
    }

    function renderMember() {
      MemberStore.open(memberEmail());
      if (MEMBER_PAGE_ALIASES[S.memberPage]) S.memberPage = MEMBER_PAGE_ALIASES[S.memberPage];
      var back = S.fromAdmin ? '<button class="btn ghost sm back-admin" data-back-admin>← Back to the admin console</button>' : '';
      app.innerHTML = '<div class="shell">' + memberSidebar() +
        '<div class="main"><div class="topbar"><button class="btn ghost sm" data-menu="member" aria-label="Open menu">' + I.menu + '</button><strong>ZF Coaching</strong></div>' +
        '<div class="content">' + back + memberContent(S.memberPage) + '</div></div></div>' +
        '<nav class="member-tabbar">' +
          tabBtn('home', 'home', 'Today') + tabBtn('workout', 'dumbbell', 'Workout') + tabBtn('diet', 'food', 'Diet') + tabBtn('progress', 'chart', 'Progress') +
          '<button data-menu="member">' + I.menu + '<span>More</span></button></nav>' +
        '<a class="wa-float" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener" aria-label="Chat with the team on WhatsApp">' + I.wa + '</a>' +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div>';
      bindMemberShell();
      bindMemberPage();
      Motion.page(app, 'member/' + S.memberPage);
    }
    function tabBtn(id, icon, label) {
      if (memberHiddenPages()[id]) return '';
      return '<button class="' + (S.memberPage === id ? 'active' : '') + '" data-member="' + id + '">' + ic(icon) + '<span>' + label + '</span></button>';
    }
    function bindMemberShell() {
      document.querySelectorAll('[data-member]').forEach(function (link) {
        link.addEventListener('click', function (event) { event.preventDefault(); S.memberPage = link.getAttribute('data-member'); closeDrawers(); renderMember(); window.scrollTo(0, 0); });
      });
      document.querySelectorAll('[data-logout]').forEach(function (button) { button.addEventListener('click', renderLogin); });
      document.querySelectorAll('[data-menu]').forEach(function (button) { button.addEventListener('click', function () { openDrawer('member'); }); });
      var scrim = document.querySelector('[data-scrim]');
      if (scrim) scrim.addEventListener('click', closeDrawers);
      var back = document.querySelector('[data-back-admin]');
      if (back) back.addEventListener('click', function () { S.role = 'admin'; S.fromAdmin = false; S.adminPage = 'openapp'; renderAdmin(); window.scrollTo(0, 0); });
    }

    function mHead(title, sub) { return '<div class="page-head"><div><h1>' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>'; }
    function meter(label, value, goal, pct, tone) {
      return '<div class="card meter' + (tone ? ' ' + tone : '') + '"><div class="meter-label">' + label + '</div>' +
        '<div class="meter-value" data-count>' + value + '</div><div class="meter-goal">' + goal + '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></div></div></div>';
    }
    function sumMeals(meals, field) { return meals.reduce(function (total, meal) { return total + (meal[field] || 0); }, 0); }
    function currentWeight() { var log = MemberStore.weights(); return log.length ? log[log.length - 1].kg : 0; }

    function memberPageExists(id) { return MEMBER_NAV.some(function (navGroup) { return navGroup.links.some(function (navItem) { return navItem.id === id; }); }) || id === 'add-diet'; }

    function memberContent(id) {
      if (memberHiddenPages()[id]) return mHead('Not in your plan') + '<div class="card"><p class="muted">' + TH('member.pageOff') + '</p></div>';
      if (!memberPageExists(id)) id = 'home';
      switch (id) {
        case 'workout': return mWorkout();
        case 'diet': return mDiet();
        case 'add-diet': return mAddDiet();
        case 'sleep': return mSleep();
        case 'weight': return mWeight();
        case 'water': return mWater();
        case 'activity': return mActivity();
        case 'scanner': return mScanner();
        case 'physique': return mPhysique();
        case 'alternatives': return mAlternatives();
        case 'bio-age': return mBioAge();
        case 'strength': return mStrength();
        case 'endurance': return mEndurance();
        case 'mobility': return mMobility();
        case 'bmr': return mCalc();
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

    function metricValue(metricId) {
      var meals = MemberStore.mealsToday();
      var values = {
        mealsLogged: [String(meals.length), 'meals today'],
        workoutsThisMonth: [String(MemberStore.workoutsSince(30)), 'workouts this month'],
        streaks: [String(MemberStore.streakDays()), 'day streak'],
        habitsLogged: [String(MemberStore.checkins().length), 'check-ins sent'],
        weight: [currentWeight().toFixed(1) + ' kg', 'current weight'],
        water: [(MemberStore.waterToday() / 1000).toFixed(2) + ' L', 'water today'],
        calories: [sumMeals(meals, 'kcal').toLocaleString(), 'kcal today'],
        bodyFat: ['18.5%', 'body fat'], steps: ['7,842', 'steps today'], sleep: ['7h 12m', 'last night'],
        waist: ['94 cm', 'waist'], restingHr: ['62 bpm', 'resting heart rate']
      };
      return values[metricId] || ['—', ''];
    }

    function mHome() {
      var hour = new Date().getHours();
      var greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
      var tpl = memberTemplate(), metrics = SettingsStore.catalog().metrics;
      var highlights = tpl.highlights.map(function (metricId) {
        var metric = metrics.filter(function (candidate) { return candidate.id === metricId; })[0];
        if (!metric) return '';
        var value = metricValue(metricId);
        return '<div class="highlight"><div class="highlight-value" data-count>' + esc(value[0]) + '</div><div class="highlight-label">' + TH(metric.termKey) + '</div></div>';
      }).join('');
      var meals = MemberStore.mealsToday(), kcal = sumMeals(meals, 'kcal');
      var done = MemberStore.doneToday().length;
      var water = MemberStore.waterToday(), waterGoal = MemberStore.waterGoal();
      return '<div class="page-head hero-head"><div><p class="eyebrow">' + greeting + '</p><h1>Today</h1></div></div>' +
        (highlights ? '<div class="highlights">' + highlights + '</div>' : '') +
        '<div class="grid c2">' +
          '<div class="card feature-card"><div class="card-kicker">Workout</div><h3>Push Day</h3><p class="muted">Chest, shoulders and triceps · ' + TODAY_WORKOUT.length + ' exercises</p>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round(done / TODAY_WORKOUT.length * 100) + '%"></div></div>' +
            '<p class="meta">' + done + ' of ' + TODAY_WORKOUT.length + ' done</p>' +
            '<button class="btn primary" data-member="workout">' + (done ? 'Continue' : 'Start workout') + '</button></div>' +
          '<div class="card"><div class="card-kicker">Meals</div><h3>' + kcal.toLocaleString() + ' <span class="unit">/ ' + DIET_TARGET.kcal.toLocaleString() + ' kcal</span></h3>' +
            (meals.length ? meals.map(function (meal) { return '<div class="kv"><span>' + esc(meal.name) + '</span><b>' + meal.kcal + ' kcal</b></div>'; }).join('') : '<p class="muted">Nothing logged yet today.</p>') +
            '<button class="btn" data-member="add-diet">Log a meal</button></div>' +
        '</div>' +
        '<div class="card water-strip"><div><div class="card-kicker">Water</div><strong>' + (water / 1000).toFixed(2) + ' L</strong> <span class="muted">of ' + (waterGoal / 1000).toFixed(1) + ' L</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, Math.round(water / waterGoal * 100)) + '%"></div></div>' +
          '<button class="btn sm" data-act-m="water" data-ml="250">+ 250 ml</button></div>';
    }

    function mWorkout() {
      var done = MemberStore.doneToday();
      var finished = MemberStore.finishedWorkouts().indexOf(MemberStore.today()) > -1;
      return mHead('Workout', 'Push / Pull / Legs · week 6 of 12') +
      '<div class="grid c3">' +
        statCard('This week', MemberStore.workoutsSince(7) + ' of 5', 'workouts finished') +
        statCard('Streak', MemberStore.streakDays() + ' days', 'in a row') +
        statCard('Program', '50%', 'week 6 of 12') +
      '</div>' +
      '<div class="card section-gap"><div class="card-kicker">Today</div><h3>Push Day</h3>' +
      TODAY_WORKOUT.map(function (exercise, i) {
        var isDone = done.indexOf(i) > -1;
        return '<div class="kv exercise-row' + (isDone ? ' is-done' : '') + '"><span><strong>' + exercise[0] + '</strong><small>' + exercise[1] + '</small></span>' +
          (isDone ? '<span class="badge green">Done</span>' : '<button class="btn sm" data-act-m="ex-done" data-i="' + i + '">Mark done</button>') + '</div>';
      }).join('') +
      '<div class="btn-row section-gap">' +
        (finished ? '<span class="badge green">Workout finished today</span>' : '<button class="btn primary" data-act-m="finish-wo">Finish workout</button>') +
        '<button class="btn" data-member="videos">Exercise videos</button></div></div>';
    }

    function mealRows(meals) {
      if (!meals.length) return '<p class="muted">Nothing logged yet today.</p>';
      return meals.map(function (meal) {
        return '<div class="kv"><span><strong>' + esc(meal.name) + '</strong><small>' + esc(meal.slot || '') + (meal.slot ? ' · ' : '') + 'P ' + meal.p + 'g · C ' + meal.c + 'g · F ' + meal.f + 'g</small></span><b>' + meal.kcal + ' kcal</b></div>';
      }).join('');
    }
    function mDiet() {
      var meals = MemberStore.mealsToday(), kcal = sumMeals(meals, 'kcal');
      // Macros is the one feature that does not remove a page: off hides only the macro targets.
      var macrosOn = SettingsStore.effectiveFeatures(memberTemplate(), 'member').macros;
      var water = MemberStore.waterToday(), waterGoal = MemberStore.waterGoal();
      function macro(label, field) {
        var eaten = sumMeals(meals, field), target = DIET_TARGET[field];
        return '<div class="macro"><div class="v">' + eaten + 'g</div><div class="l">' + label + ' / ' + target + 'g</div><div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, Math.round(eaten / target * 100)) + '%"></div></div></div>';
      }
      return mHead('Diet', 'Balanced plan · ' + DIET_TARGET.kcal.toLocaleString() + ' kcal a day') +
      '<div class="grid ' + (macrosOn ? 'c3' : 'c2') + '">' +
        meter('Calories', kcal.toLocaleString(), 'of ' + DIET_TARGET.kcal.toLocaleString() + ' kcal', kcal / DIET_TARGET.kcal * 100) +
        (macrosOn ? '<div class="card"><div class="meter-label">Macros</div><div class="grid c3 macros">' + macro('Protein', 'p') + macro('Carbs', 'c') + macro('Fat', 'f') + '</div></div>' : '') +
        meter('Water', (water / 1000).toFixed(2) + ' L', 'of ' + (waterGoal / 1000).toFixed(1) + ' L', water / waterGoal * 100, 'blue') +
      '</div>' +
      '<div class="card section-gap"><h3>Today\'s meals</h3>' + mealRows(meals) +
      '<div class="btn-row section-gap"><button class="btn primary" data-member="add-diet">Log a meal</button><button class="btn" data-member="recipes">Recipes</button></div></div>';
    }

    function mAddDiet() {
      var recipeOptions = RECIPES.map(function (recipe) { return '<option value="' + esc(recipe.n) + '">' + esc(recipe.n) + ' · ' + recipe.kcal + ' kcal</option>'; }).join('');
      return mHead('Log a meal') +
      '<div class="card narrow"><form id="diet-form" class="form-stack">' +
      '<div><label class="field" for="de-meal">Meal</label><select class="input" id="de-meal"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></div>' +
      '<div><label class="field" for="de-recipe">From the recipes</label><select class="input" id="de-recipe">' + recipeOptions + '</select></div>' +
      '<div><label class="field" for="de-custom">Or type a food</label><input class="input" id="de-custom" placeholder="Grilled chicken sandwich" /></div>' +
      '<div><label class="field" for="de-grams">Portion (grams)</label><input class="input" id="de-grams" type="number" value="300" min="1" /></div>' +
      '<button class="btn primary" type="submit">Add to today</button></form></div>' +
      '<div class="card narrow section-gap"><h3>Logged today</h3>' + mealRows(MemberStore.mealsToday()) + '</div>';
    }

    function mWeight() {
      var log = MemberStore.weights(), first = log[0], last = log[log.length - 1];
      var values = log.map(function (entry) { return entry.kg; });
      var max = Math.max.apply(null, values) + 0.5, min = Math.min.apply(null, values) - 0.5;
      var points = log.map(function (entry, i) {
        var pointX = log.length > 1 ? Math.round(i / (log.length - 1) * 360) : 180;
        var pointY = Math.round(8 + (max - entry.kg) / (max - min) * 84);
        return pointX + ',' + pointY;
      }).join(' ');
      var lastPoint = points.split(' ').pop().split(',');
      var change = last.kg - first.kg;
      return mHead('Weight') +
      '<div class="grid c3">' +
        statCard('Current', last.kg.toFixed(1) + ' kg', last.date === MemberStore.today() ? 'logged today' : 'last logged ' + last.date) +
        statCard('Change', (change > 0 ? '+' : '') + change.toFixed(1) + ' kg', 'since ' + new Date(first.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) +
        statCard('Goal', '80 kg', Math.max(0, last.kg - 80).toFixed(1) + ' kg to go', 'amber') +
      '</div>' +
      '<div class="card section-gap"><h3>Trend</h3>' +
      '<svg class="trend" viewBox="0 0 360 100" role="img" aria-label="Weight trend from ' + first.kg + ' to ' + last.kg + ' kilograms">' +
      '<polyline class="trend-line" points="' + points + '" /><circle class="trend-dot" cx="' + lastPoint[0] + '" cy="' + lastPoint[1] + '" r="4" /></svg>' +
      '<form id="weight-form" class="inline-form"><label class="sr-only" for="w-val">Today\'s weight in kg</label><input class="input" id="w-val" type="number" step="0.1" min="20" max="400" placeholder="Today\'s weight (kg)" required /><button class="btn primary" type="submit">Log weight</button></form></div>';
    }

    function mWater() {
      var water = MemberStore.waterToday(), goal = MemberStore.waterGoal();
      var pct = Math.min(100, Math.round(water / goal * 100));
      return mHead('Water') +
      '<div class="card narrow center"><div class="big-number" data-count>' + (water / 1000).toFixed(2) + ' L</div>' +
      '<p class="muted">of ' + (goal / 1000).toFixed(2) + ' L · ' + pct + '%</p>' +
      '<div class="progress-track tall"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="btn-row center"><button class="btn" data-act-m="water" data-ml="250">+ 250 ml</button><button class="btn" data-act-m="water" data-ml="500">+ 500 ml</button><button class="btn ghost" data-act-m="water-reset">Reset</button></div></div>' +
      '<div class="card narrow section-gap"><h3>Your daily goal</h3><form id="wc-form" class="form-stack">' +
      '<div class="grid c2"><div><label class="field" for="wc-w">Body weight (kg)</label><input class="input" id="wc-w" type="number" value="' + Math.round(currentWeight()) + '" min="1" /></div>' +
      '<div><label class="field" for="wc-a">Training</label><select class="input" id="wc-a"><option value="0">Rest day</option><option value="350" selected>Moderate</option><option value="700">Intense</option></select></div></div>' +
      '<button class="btn primary" type="submit">Set as my goal</button></form><p class="meta">35 ml per kg of body weight, plus extra on training days.</p></div>';
    }

    function mSleep() {
      return mHead('Sleep Analysis', 'Last night and your 7-day pattern.') +
      '<div class="grid c3">' +
        meter('Sleep duration', '7h 12m', 'Goal 8h', 90) +
        meter('Sleep score', '82', 'Good', 82) +
        meter('Deep sleep', '1h 24m', '19% of the night', 64) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.6rem">Sleep stages</h3>' +
        [['Awake', '18 min', 6], ['REM', '1h 38m', 23], ['Light', '4h 10m', 58], ['Deep', '1h 24m', 19]].map(function (stage) {
          return '<div class="kv"><span>' + stage[0] + '</span><b>' + stage[1] + '</b></div><div class="progress-track" style="margin-bottom:.4rem"><div class="progress-fill" style="width:' + stage[2] + '%"></div></div>';
        }).join('') +
      '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">Your sleep score improved 6 points this week. Keep the same bedtime to protect recovery.</p></div>';
    }

    function mActivity() {
      return mHead('Activity & Steps', 'Your daily movement outside workouts.') +
      '<div class="grid c3">' +
        meter('Steps today', '7,842', 'of 10,000 goal', 78) +
        meter('Distance', '5.6 km', 'Walking + running', 62) +
        meter('Active minutes', '64 min', 'of 90 min goal', 71) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">This week</h3>' +
      [['Mon', 9200], ['Tue', 8100], ['Wed', 10450], ['Thu', 6980], ['Fri', 11230], ['Sat', 8740], ['Sun', 7842]].map(function (day) {
        return '<div class="kv"><span>' + day[0] + '</span><b>' + day[1].toLocaleString() + ' steps</b></div><div class="progress-track" style="margin-bottom:.35rem"><div class="progress-fill" style="width:' + Math.round(day[1] / 120) + '%"></div></div>';
      }).join('') + '</div>';
    }

    function mScanner() {
      return mHead('Nutrition Scanner', 'Point your camera at any food to estimate calories and macros.') +
      '<div class="card" style="max-width:640px"><div class="video-frame" style="aspect-ratio:4/3"><div><span style="display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--green);color:#fff">' + ic('scan') + '</span>' +
      '<div style="font-weight:700;margin-top:.7rem">Camera scanner</div><div style="font-size:.85rem;opacity:.75">Align your food inside the frame</div></div></div>' +
      '<button class="btn primary" style="width:100%;margin-top:1rem" data-act-m="scan-run">Scan this meal</button>' +
      '<div id="scan-result"></div></div>';
    }

    function mPhysique() {
      return mHead('Physique photos', 'Front, side and back photos for your next check-in.') +
      '<div class="grid c3">' +
        statCard('Body fat estimate', '18.5%', 'from your coach\'s last assessment') +
        statCard('Muscle trend', '+0.8 kg', 'last 8 weeks') +
        statCard('Posture', '86 / 100', 'good alignment') +
      '</div>' +
      '<div class="card section-gap"><h3>Add photos</h3><p class="muted">Good light, same spot each time. Your coach compares them at your monthly assessment.</p>' +
      '<label class="btn section-gap pf-file">Choose photos<input type="file" id="physique-photos" accept="image/*" multiple class="sr-only" /></label>' +
      '<div id="physique-preview" class="photo-preview"></div></div>';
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
