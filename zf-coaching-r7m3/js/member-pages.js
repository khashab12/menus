    function mStrength() {
      return mHead('Strength Test', 'Measure your one-rep max and compare it with ACSM normative data.') +
      '<div class="grid c2">' +
        '<div class="card"><span class="icon-tile" style="margin-bottom:.7rem">' + ic('dumbbell') + '</span><h3>Upper Body Strength</h3>' +
        '<p style="color:var(--ink-2);margin-top:.3rem">Bench press 1RM assessment using ACSM normative data</p>' +
        '<form class="st-form" data-test="bench" style="display:grid;gap:.7rem;margin-top:1rem">' +
        '<div><label class="field">Weight lifted (kg)</label><input class="input st-w" type="number" value="80" min="1" /></div>' +
        '<div><label class="field">Reps completed</label><input class="input st-r" type="number" value="5" min="1" max="15" /></div>' +
        '<div><label class="field">Your body weight (kg)</label><input class="input st-bw" type="number" value="86" min="1" /></div>' +
        '<button class="btn primary" type="submit">Calculate 1RM</button><div class="st-out"></div></form></div>' +
        '<div class="card"><span class="icon-tile blue" style="margin-bottom:.7rem">' + ic('dumbbell') + '</span><h3>Lower Body Strength</h3>' +
        '<p style="color:var(--ink-2);margin-top:.3rem">Leg press 1RM assessment using ACSM normative data</p>' +
        '<form class="st-form" data-test="leg" style="display:grid;gap:.7rem;margin-top:1rem">' +
        '<div><label class="field">Weight lifted (kg)</label><input class="input st-w" type="number" value="160" min="1" /></div>' +
        '<div><label class="field">Reps completed</label><input class="input st-r" type="number" value="6" min="1" max="15" /></div>' +
        '<div><label class="field">Your body weight (kg)</label><input class="input st-bw" type="number" value="86" min="1" /></div>' +
        '<button class="btn primary" type="submit">Calculate 1RM</button><div class="st-out"></div></form></div>' +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">ACSM normative ratings (1RM ÷ body weight)</h3>' +
      '<div class="kv"><span>Bench press — Excellent</span><b>Above 1.25</b></div><div class="kv"><span>Bench press — Good</span><b>1.00 – 1.25</b></div><div class="kv"><span>Bench press — Average</span><b>0.80 – 1.00</b></div><div class="kv"><span>Bench press — Below average</span><b>Under 0.80</b></div>' +
      '<div class="kv"><span>Leg press — Excellent</span><b>Above 2.30</b></div><div class="kv"><span>Leg press — Good</span><b>1.90 – 2.30</b></div><div class="kv"><span>Leg press — Average</span><b>1.50 – 1.90</b></div><div class="kv"><span>Leg press — Below average</span><b>Under 1.50</b></div></div>';
    }

    function mEndurance() {
      return mHead('Endurance Test', 'The 12-minute Cooper run test.') +
      '<div class="card" style="max-width:640px"><p style="color:var(--ink-2)">Run or walk as far as you can in 12 minutes on a flat track, then enter the distance to estimate your VO₂ max.</p>' +
      '<form id="coop-form" style="display:grid;gap:.8rem;margin-top:1rem">' +
      '<div><label class="field">Distance covered (meters)</label><input class="input" id="coop-d" type="number" value="2400" min="100" /></div>' +
      '<button class="btn primary" type="submit">Calculate VO₂ max</button><div id="coop-out"></div></form></div>' +
      '<div class="grid c3" style="margin-top:1rem">' +
        statCard('Last test', '2,400 m', '4 weeks ago') +
        statCard('VO₂ max estimate', '40.1', 'ml/kg/min — Good') +
        statCard('Next test due', 'In 5 days', 'Set by your coach', 'amber') + '</div>';
    }

    var MOBILITY_DRILLS = [['Shoulder mobility', 'Reach both hands behind your back'], ['Hip mobility 90/90', 'Rotate both hips without lifting the feet'], ['Ankle mobility', 'Knee passes the toes with the heel down'], ['Thoracic rotation', 'Rotate the upper back 45° each side'], ['Deep squat hold', 'Hold a full squat for 30 seconds']];
    var MOBILITY_LEVELS = ['Pass', 'Tight', 'Pain'];

    function mMobility() {
      var latest = MemberStore.latestMobility();
      return mHead('Mobility test', 'Mark what you can do comfortably.') +
      '<div class="card narrow">' + MOBILITY_DRILLS.map(function (drill, i) {
        var chosen = latest ? latest.results[i] : 'Pass';
        return '<div class="follow-row"><div class="grow"><strong>' + drill[0] + '</strong><div class="muted small">' + drill[1] + '</div></div>' +
        '<span class="seg mob-seg" role="group" aria-label="' + drill[0] + '">' + MOBILITY_LEVELS.map(function (level) {
          return '<button type="button" class="' + (chosen === level ? 'on' : '') + '" aria-pressed="' + (chosen === level) + '">' + level + '</button>';
        }).join('') + '</span></div>';
      }).join('') +
      '<div class="btn-row section-gap"><button class="btn primary" data-act-m="mob-save">Save results</button>' +
      (latest ? '<span class="meta">Last saved ' + latest.date + '</span>' : '') + '</div></div>';
    }

    function mCalc() {
      return mHead('Calorie calculator', 'Mifflin-St Jeor: calories at rest and for your activity level.') +
      '<div class="card narrow"><form class="calc-form form-stack">' +
      '<div><label class="field" for="cf-g">Sex</label><select class="input cf-g" id="cf-g"><option value="m">Male</option><option value="f">Female</option></select></div>' +
      '<div class="grid c3"><div><label class="field" for="cf-age">Age</label><input class="input cf-age" id="cf-age" type="number" value="32" min="1" /></div>' +
      '<div><label class="field" for="cf-w">Weight (kg)</label><input class="input cf-w" id="cf-w" type="number" value="' + Math.round(currentWeight()) + '" min="1" /></div>' +
      '<div><label class="field" for="cf-h">Height (cm)</label><input class="input cf-h" id="cf-h" type="number" value="178" min="1" /></div></div>' +
      '<div><label class="field" for="cf-act">Activity</label><select class="input cf-act" id="cf-act"><option value="1.2">Mostly sitting</option><option value="1.375">Light, 1-3 sessions a week</option><option value="1.55" selected>Moderate, 3-5 sessions</option><option value="1.725">Active, 6-7 sessions</option><option value="1.9">Athlete, twice a day</option></select></div>' +
      '<button class="btn primary" type="submit">Calculate</button><div class="cf-out"></div></form></div>';
    }

    function mRecipes() {
      var cats = ['All'].concat(RECIPES.map(function (recipe) { return recipe.cat; }).filter(function (category, i, all) { return all.indexOf(category) === i; }));
      var query = S.recipeQ.toLowerCase();
      var matches = RECIPES.filter(function (recipe) {
        return (S.recipeCat === 'All' || recipe.cat === S.recipeCat) && (!query || recipe.n.toLowerCase().indexOf(query) > -1);
      });
      var cards = matches.map(function (recipe) {
        return '<div class="card recipe-card"><div class="recipe-thumb" style="--thumb:' + recipe.col + '">' + esc(initials(recipe.n)) + '</div>' +
        '<div class="body"><h3>' + esc(recipe.n) + '</h3><div class="recipe-meta">' +
        '<span class="badge green">' + recipe.kcal + ' kcal</span><span class="badge grey">P ' + recipe.p + 'g</span><span class="badge grey">C ' + recipe.c + 'g</span><span class="badge grey">F ' + recipe.f + 'g</span><span class="badge grey">' + recipe.min + ' min</span></div>' +
        '<button class="btn sm" data-act-m="recipe-add" data-n="' + esc(recipe.n) + '">Add to today</button></div></div>';
      }).join('');
      return mHead('Recipes') +
      '<div class="toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
      '<input class="input" id="recipe-q" type="search" placeholder="Search recipes" aria-label="Search recipes" value="' + esc(S.recipeQ) + '" /></div>' +
      '<div class="chip-row">' + cats.map(function (category) { return '<button class="chip' + (S.recipeCat === category ? ' on' : '') + '" data-rcat="' + category + '">' + category + '</button>'; }).join('') + '</div></div>' +
      '<div class="recipe-grid">' + (cards || '<div class="card muted">No recipes match.</div>') + '</div>' +
      '<p class="meta">' + matches.length + ' of ' + RECIPES.length + ' recipes</p>';
    }

    function mVideos() {
      var own = [['Barbell bench press', '4:32'], ['Squat depth and bracing', '6:10'], ['Deadlift setup', '5:47'], ['Leg press foot placement', '3:58']];
      return mHead('Exercise videos') +
      '<div class="section-label">From YouTube</div><div class="grid c2">' +
      '<div class="card"><iframe class="video-embed" src="https://www.youtube-nocookie.com/embed/IODxDxX7oiA" title="Push-up technique" loading="lazy" allowfullscreen></iframe><h3>Push-up technique</h3></div>' +
      '<div class="card"><iframe class="video-embed" src="https://www.youtube-nocookie.com/embed/UBMk30rjy0o" title="Full workout follow-along" loading="lazy" allowfullscreen></iframe><h3>Full workout follow-along</h3></div></div>' +
      '<div class="section-label">Filmed by your coach</div><div class="grid c2">' +
      own.map(function (video) {
        return '<div class="card video-soon"><div><strong>' + esc(video[0]) + '</strong><div class="muted small">' + video[1] + '</div></div><span class="badge grey">Coming soon</span></div>';
      }).join('') + '</div>';
    }

    function mPrograms() {
      var assigned = [['Push / Pull / Legs', '5 days a week · 12 weeks · Advanced', 50], ['Upper / Lower Split', '4 days a week · 8 weeks · Intermediate', 0], ['Full Body Foundations', '3 days a week · 6 weeks · Beginner', 100]];
      var mine = MemberStore.savedWorkouts();
      return mHead('Programs') +
      '<div class="grid c3">' + assigned.map(function (program) {
        var state = program[2] === 100 ? 'Completed' : program[2] === 0 ? 'Not started' : program[2] + '% done';
        return '<div class="card"><h3>' + program[0] + '</h3><p class="muted small">' + program[1] + '</p>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + program[2] + '%"></div></div><p class="meta">' + state + '</p>' +
        '<button class="btn ' + (program[2] > 0 && program[2] < 100 ? 'primary' : '') + '" data-member="workout">' + (program[2] === 100 ? 'Review' : program[2] === 0 ? 'Start' : 'Continue') + '</button></div>';
      }).join('') + '</div>' +
      '<div class="section-label">Your own workouts</div>' +
      (mine.length ? '<div class="grid c3">' + mine.map(function (workout) {
        return '<div class="card"><h3>' + esc(workout.name) + '</h3><p class="muted small">' + workout.items.length + ' exercises · saved ' + workout.date + '</p>' +
          workout.items.map(function (exerciseLine) { return '<div class="kv small"><span>' + esc(exerciseLine) + '</span></div>'; }).join('') + '</div>';
      }).join('') + '</div>' : '<div class="card"><p class="muted">You have not built a workout yet.</p><button class="btn" data-member="builder">Build a workout</button></div>');
    }

    function mBuilder() {
      var exercises = ['Barbell Bench Press', 'Squat', 'Deadlift', 'Overhead Press', 'Barbell Row', 'Leg Press', 'Lat Pulldown', 'Bicep Curl', 'Triceps Pushdown', 'Plank'];
      return mHead('Build a workout', 'Pick exercises, sets and reps, then save it to your programs.') +
      '<div class="grid c2 builder"><div class="card"><h3>Exercises</h3>' +
      exercises.map(function (exercise) {
        return '<div class="kv"><span>' + exercise + '</span><span class="row-controls"><select class="input b-sets" aria-label="Sets for ' + exercise + '"><option>3 sets</option><option>4 sets</option><option>5 sets</option></select><select class="input b-reps" aria-label="Reps for ' + exercise + '"><option>8 reps</option><option>10 reps</option><option>12 reps</option><option>15 reps</option></select><button class="btn sm" data-act-m="b-add" data-n="' + exercise + '">Add</button></span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>Your session</h3><div id="builder-out">' + builderListHtml() + '</div>' +
      '<label class="field section-gap" for="b-name">Name</label><input class="input" id="b-name" placeholder="Upper body at home" />' +
      '<button class="btn primary section-gap" data-act-m="b-save">Save to my programs</button></div></div>';
    }
    var builderSession = [];
    function builderListHtml() {
      if (!builderSession.length) return '<p class="muted">No exercises yet.</p>';
      return builderSession.map(function (exerciseLine, i) { return '<div class="kv"><span>' + esc(exerciseLine) + '</span><button class="btn ghost sm" data-act-m="b-remove" data-i="' + i + '" aria-label="Remove">✕</button></div>'; }).join('');
    }

    function mMealPlans() {
      var plans = [['Balanced', '2,200 kcal · P 165g · C 220g · F 73g', true], ['Fat loss', '1,800 kcal · P 170g · C 150g · F 58g', false], ['Muscle gain', '2,800 kcal · P 190g · C 330g · F 80g', false], ['Low carb', '1,900 kcal · P 175g · C 90g · F 92g', false]];
      var requested = MemberStore.planRequests();
      return mHead('Meal plans', 'Set by your nutrition coach.') +
      '<div class="grid c2">' + plans.map(function (mealPlan) {
        var action = mealPlan[2] ? '<span class="badge green">Your plan</span>' : requested.indexOf(mealPlan[0]) > -1 ? '<span class="badge amber">Requested</span>' : '<button class="btn sm" data-act-m="plan-ask" data-n="' + mealPlan[0] + '">Ask to switch</button>';
        return '<div class="card plan-card"><div><h3>' + mealPlan[0] + '</h3><p class="muted small">' + mealPlan[1] + '</p></div>' + action + '</div>';
      }).join('') + '</div>' +
      '<div class="card section-gap"><h3>A day on your plan</h3>' +
      [['Breakfast', 'Protein pancakes and Greek yogurt', '690 kcal'], ['Lunch', 'Grilled chicken shawarma bowl', '520 kcal'], ['Snack', 'Chocolate protein smoothie', '290 kcal'], ['Dinner', 'Baked salmon with herbs and rice', '700 kcal']].map(function (meal) {
        return '<div class="kv"><span><strong>' + meal[0] + '</strong><small>' + meal[1] + '</small></span><b>' + meal[2] + '</b></div>';
      }).join('') + '</div>';
    }

    function mProgress() {
      var log = MemberStore.weights(), first = log[0], last = log[log.length - 1];
      var weeks = Math.max(1, Math.round((new Date(last.date) - new Date(first.date)) / 6048e5));
      var perWeek = (first.kg - last.kg) / weeks;
      return mHead('Progress') +
      '<div class="grid c4">' +
        statCard('Weight', last.kg.toFixed(1) + ' kg', (last.kg - first.kg).toFixed(1) + ' kg in ' + weeks + ' weeks') +
        statCard('Waist', '94 cm', '−5 cm') +
        statCard('Chest', '108 cm', '+2 cm') +
        statCard('Body fat', '18.5%', '−2.1%') +
      '</div>' +
      '<div class="grid c2 section-gap">' +
      '<div class="card"><h3>Measurements</h3>' +
      [['Waist', '99 cm', '94 cm'], ['Hips', '104 cm', '101 cm'], ['Chest', '106 cm', '108 cm'], ['Arm', '38 cm', '39.5 cm'], ['Thigh', '62 cm', '60 cm']].map(function (measurement) {
        return '<div class="kv"><span>' + measurement[0] + '</span><span class="muted">' + measurement[1] + ' → <b>' + measurement[2] + '</b></span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>What it means</h3><p class="muted">You are losing about <b>' + perWeek.toFixed(2) + ' kg a week</b>' + (perWeek > 0.25 && perWeek < 1 ? ', a healthy pace for your plan.' : '.') + ' Waist is down while chest is up, so the loss is coming from fat rather than muscle.</p>' +
      '<button class="btn section-gap" data-member="weight">Log weight</button></div></div>';
    }

    function mMessages() {
      return mHead('Messages') +
      '<div class="chat-shell single"><div class="chat-main">' +
      '<div class="head"><span class="avatar">CK</span><div><div class="strong">Coach Karim</div><div class="muted small">Replies within the day</div></div>' +
      '<a class="btn sm wa" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + ' WhatsApp</a></div>' +
      '<div class="chat-body" id="m-chat-body">' + MemberStore.messages().map(function (message) {
        return '<div class="bubble ' + (message.from === 'me' ? 'out' : 'in') + '">' + esc(message.text) + '<span class="tm">' + esc(message.date) + '</span></div>';
      }).join('') + '</div>' +
      '<form class="chat-input" id="m-chat-form"><label class="sr-only" for="m-chat-text">Message</label><input class="input" id="m-chat-text" type="text" placeholder="Write to your coach" autocomplete="off" /><button class="btn primary" type="submit">Send</button></form>' +
      '</div></div>';
    }

    function mQuizzes() {
      var sent = MemberStore.checkins().slice().reverse();
      return mHead('Check-ins', 'Your weekly answers keep your plan up to date.') +
      '<div class="grid c2">' +
      '<div class="card"><h3>This week</h3>' +
      '<form id="quiz-form" class="form-stack">' +
      '<div><label class="field" for="q-workouts">Workouts finished</label><select class="input" id="q-workouts"><option>5 of 5</option><option>4 of 5</option><option>3 of 5</option><option>Fewer than 3</option></select></div>' +
      '<div><label class="field" for="q-diet">How closely you followed the diet</label><select class="input" id="q-diet"><option>90-100%</option><option>70-89%</option><option>50-69%</option><option>Under 50%</option></select></div>' +
      '<div><label class="field" for="q-energy">Energy and recovery, 1 to 10</label><input class="input" id="q-energy" type="number" min="1" max="10" value="8" /></div>' +
      '<div><label class="field" for="q-notes">Anything your coach should know</label><textarea class="input" id="q-notes" rows="3"></textarea></div>' +
      '<button class="btn primary" type="submit">Send check-in</button></form></div>' +
      '<div class="card"><h3>History</h3>' +
      sent.map(function (checkin) { return '<div class="kv"><span>Weekly check-in<small>' + esc(checkin.date) + ' · ' + esc(checkin.answers.workouts) + ' workouts · diet ' + esc(checkin.answers.diet) + '</small></span>' + statusBadge('COMPLETED') + '</div>'; }).join('') +
      [['Workout update, week 6', 'COMPLETED'], ['Diet update, week 6', 'COMPLETED'], ['First check-in', 'COMPLETED']].map(function (quiz) {
        return '<div class="kv"><span>' + quiz[0] + '</span>' + statusBadge(quiz[1]) + '</div>';
      }).join('') + '</div></div>';
    }

    function saveAndRender(stored, message) { toast(stored === false ? failureMessage('common.saveFailed') : message); renderMember(); }

    function bindMemberPage() {
      document.querySelectorAll('[data-rcat]').forEach(function (button) {
        button.addEventListener('click', function () { S.recipeCat = button.getAttribute('data-rcat'); renderMember(); });
      });
      var recipeSearch = document.getElementById('recipe-q');
      if (recipeSearch) recipeSearch.addEventListener('input', function () {
        S.recipeQ = recipeSearch.value; renderMember();
        var refreshed = document.getElementById('recipe-q');
        if (refreshed) { refreshed.focus(); refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length); }
      });
      document.querySelectorAll('.st-form').forEach(function (f) {
        f.addEventListener('submit', function (event) {
          event.preventDefault();
          var liftedWeight = parseFloat(f.querySelector('.st-w').value) || 0;
          var reps = parseFloat(f.querySelector('.st-r').value) || 0;
          var bw = parseFloat(f.querySelector('.st-bw').value) || 1;
          var rm = liftedWeight * (1 + reps / 30);
          var ratio = rm / bw;
          var bands = f.getAttribute('data-test') === 'bench' ? [1.25, 1.0, 0.8] : [2.3, 1.9, 1.5];
          var rating = ratio >= bands[0] ? 'Excellent' : ratio >= bands[1] ? 'Good' : ratio >= bands[2] ? 'Average' : 'Below average';
          f.querySelector('.st-out').innerHTML = '<div class="result"><strong>Estimated 1RM: ' + rm.toFixed(1) + ' kg</strong><span>' + ratio.toFixed(2) + ' × body weight · ACSM rating: <b>' + rating + '</b></span></div>';
        });
      });
      document.querySelectorAll('.calc-form').forEach(function (f) {
        f.addEventListener('submit', function (event) {
          event.preventDefault();
          var sex = f.querySelector('.cf-g').value;
          var age = parseFloat(f.querySelector('.cf-age').value) || 0;
          var weightKg = parseFloat(f.querySelector('.cf-w').value) || 0;
          var heightCm = parseFloat(f.querySelector('.cf-h').value) || 0;
          var bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'm' ? 5 : -161);
          var tdee = bmr * (parseFloat(f.querySelector('.cf-act').value) || 1.55);
          f.querySelector('.cf-out').innerHTML = '<div class="result"><strong>' + Math.round(tdee).toLocaleString() + ' kcal a day to stay the same</strong>' +
            '<span>At rest: <b>' + Math.round(bmr).toLocaleString() + '</b> · To lose fat: <b>' + Math.round(tdee - 500).toLocaleString() + '</b> · To gain muscle: <b>' + Math.round(tdee + 300).toLocaleString() + '</b></span></div>';
        });
      });
      var waterGoalForm = document.getElementById('wc-form');
      if (waterGoalForm) waterGoalForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var weightKg = parseFloat(document.getElementById('wc-w').value) || 0;
        var extra = parseFloat(document.getElementById('wc-a').value) || 0;
        var goal = Math.round((weightKg * 35 + extra) / 50) * 50;
        saveAndRender(MemberStore.setWaterGoal(goal), 'Daily goal set to ' + (goal / 1000).toFixed(2) + ' L.');
      });
      var cooperForm = document.getElementById('coop-form');
      if (cooperForm) cooperForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var distanceMeters = parseFloat(document.getElementById('coop-d').value) || 0;
        var vo2 = (distanceMeters - 504.9) / 44.73;
        document.getElementById('coop-out').innerHTML = '<div class="result"><strong>VO₂ max: ' + vo2.toFixed(1) + ' ml/kg/min</strong></div>';
      });
      var dietForm = document.getElementById('diet-form');
      if (dietForm) dietForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var custom = document.getElementById('de-custom').value.trim();
        var slot = document.getElementById('de-meal').value;
        var grams = parseFloat(document.getElementById('de-grams').value) || 300;
        var recipe = RECIPES.filter(function (candidate) { return candidate.n === document.getElementById('de-recipe').value; })[0];
        // Recipe nutrition is per serving (about 300 g); scale by the portion entered.
        var scale = grams / 300;
        var meal = custom ? { name: custom, slot: slot, kcal: Math.round(grams * 1.8), p: Math.round(grams * 0.12), c: Math.round(grams * 0.14), f: Math.round(grams * 0.06) }
          : { name: recipe.n, slot: slot, kcal: Math.round(recipe.kcal * scale), p: Math.round(recipe.p * scale), c: Math.round(recipe.c * scale), f: Math.round(recipe.f * scale) };
        S.memberPage = 'diet';
        saveAndRender(MemberStore.addMeal(meal), meal.name + ' added.');
      });
      var weightForm = document.getElementById('weight-form');
      if (weightForm) weightForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var kg = parseFloat(document.getElementById('w-val').value);
        if (!(kg > 20 && kg < 400)) return;
        saveAndRender(MemberStore.logWeight(Math.round(kg * 10) / 10), 'Weight logged.');
      });
      var quizForm = document.getElementById('quiz-form');
      if (quizForm) quizForm.addEventListener('submit', function (event) {
        event.preventDefault();
        saveAndRender(MemberStore.addCheckin({ workouts: fieldValue('q-workouts'), diet: fieldValue('q-diet'), energy: fieldValue('q-energy'), notes: fieldValue('q-notes') }), 'Check-in sent to your coach.');
      });
      var chatForm = document.getElementById('m-chat-form');
      if (chatForm) {
        var chatBody = document.getElementById('m-chat-body'); if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
        chatForm.addEventListener('submit', function (event) {
          event.preventDefault();
          var text = fieldValue('m-chat-text'); if (!text) return;
          if (MemberStore.sendMessage(text) === false) toast(failureMessage('common.saveFailed'));
          renderMember();
          var input = document.getElementById('m-chat-text'); if (input) input.focus();
        });
      }
      var photoInput = document.getElementById('physique-photos');
      if (photoInput) photoInput.addEventListener('change', function () {
        var preview = document.getElementById('physique-preview');
        preview.innerHTML = [].slice.call(photoInput.files, 0, 3).map(function (file) { return '<img alt="' + esc(file.name) + '" src="' + URL.createObjectURL(file) + '" />'; }).join('');
      });
      document.querySelectorAll('[data-act-m]').forEach(function (button) {
        button.addEventListener('click', function () {
          var act = button.getAttribute('data-act-m');
          if (act === 'water') saveAndRender(MemberStore.addWater(parseInt(button.getAttribute('data-ml'), 10)), '+' + button.getAttribute('data-ml') + ' ml');
          else if (act === 'water-reset') saveAndRender(MemberStore.resetWater(), 'Water reset for today.');
          else if (act === 'ex-done') saveAndRender(MemberStore.markExerciseDone(parseInt(button.getAttribute('data-i'), 10)), 'Nice. Next one.');
          else if (act === 'finish-wo') saveAndRender(MemberStore.finishWorkout(), 'Workout finished. Your coach can see it.');
          else if (act === 'scan-run') {
            document.getElementById('scan-result').innerHTML = '<div class="result"><strong>Grilled chicken with rice</strong><span>540 kcal · P 48g · C 52g · F 12g</span><button class="btn sm primary" id="scan-add">Add to today</button></div>';
            document.getElementById('scan-add').addEventListener('click', function () { saveAndRender(MemberStore.addMeal({ name: 'Grilled chicken with rice', slot: 'Scanned', kcal: 540, p: 48, c: 52, f: 12 }), 'Added to today.'); });
          }
          else if (act === 'mob-save') {
            var results = [].map.call(document.querySelectorAll('.mob-seg'), function (seg) { var selectedLevel = seg.querySelector('.on'); return selectedLevel ? selectedLevel.textContent : 'Pass'; });
            saveAndRender(MemberStore.saveMobility(results), 'Mobility results saved.');
          }
          else if (act === 'plan-ask') saveAndRender(MemberStore.requestPlan(button.getAttribute('data-n')), 'Your coach will review the request.');
          else if (act === 'recipe-add') {
            var recipe = RECIPES.filter(function (candidate) { return candidate.n === button.getAttribute('data-n'); })[0];
            if (recipe) saveAndRender(MemberStore.addMeal({ name: recipe.n, slot: 'Recipe', kcal: recipe.kcal, p: recipe.p, c: recipe.c, f: recipe.f }), recipe.n + ' added to today.');
          }
          else if (act === 'b-add') {
            var row = button.closest('.kv');
            builderSession.push(button.getAttribute('data-n') + ' · ' + row.querySelector('.b-sets').value + ' × ' + row.querySelector('.b-reps').value);
            document.getElementById('builder-out').innerHTML = builderListHtml(); bindMemberPage();
          }
          else if (act === 'b-remove') { builderSession.splice(parseInt(button.getAttribute('data-i'), 10), 1); document.getElementById('builder-out').innerHTML = builderListHtml(); bindMemberPage(); }
          else if (act === 'b-save') {
            if (!builderSession.length) { toast('Add at least one exercise first.'); return; }
            var name = fieldValue('b-name') || 'My workout';
            var stored = MemberStore.saveWorkout(name, builderSession.slice());
            builderSession = []; S.memberPage = 'programs';
            saveAndRender(stored, name + ' saved to your programs.');
          }
        });
      });
      document.querySelectorAll('.mob-seg button').forEach(function (button) {
        button.addEventListener('click', function () {
          button.closest('.seg').querySelectorAll('button').forEach(function (sibling) { sibling.classList.remove('on'); sibling.setAttribute('aria-pressed', 'false'); });
          button.classList.add('on'); button.setAttribute('aria-pressed', 'true');
        });
      });
    }

    function mSubscription() {
      return mHead('Subscription & Payments', 'Your plan, renewal and payment history.') +
      '<div class="grid c3">' +
        statCard('Current plan', 'Premium · Monthly', 'Full coaching + all features') +
        statCard('Renews on', 'In 8 days', 'Auto-renewal is on', 'amber') +
        statCard('Price', 'EGP 1,500 / month', 'Paid by card') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">Payment history</h3>' +
      [['Dec 2026 — Premium Monthly', 'EGP 1,500', 'Paid'], ['Nov 2026 — Premium Monthly', 'EGP 1,500', 'Paid'], ['Oct 2026 — Premium Monthly', 'EGP 1,500', 'Paid']].map(function (payment) {
        return '<div class="kv"><span>' + payment[0] + '</span><span><b>' + payment[1] + '</b> &nbsp;<span class="badge green">' + payment[2] + '</span></span></div>';
      }).join('') +
      '<p style="color:var(--ink-2);font-size:.9rem;margin-top:1rem">Questions about billing? Message the team on WhatsApp and they will sort it out.</p>' +
      '<a class="btn wa" style="margin-top:.7rem" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + ' Chat on WhatsApp</a></div>';
    }

    // Entering the member app from the admin console must keep a way back.
    var _goMember = goMember;
    goMember = function (page) {
      S.fromAdmin = (S.role === 'admin');
      _goMember(page);
    };

    renderLogin();
