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

    function mMobility() {
      var drills = [['Shoulder mobility', 'Reach both hands behind your back'], ['Hip mobility — 90/90', 'Rotate both hips without lifting the feet'], ['Ankle mobility', 'Knee passes the toes with heel down'], ['Thoracic rotation', 'Rotate the upper back 45° each side'], ['Deep squat hold', 'Hold a full squat for 30 seconds']];
      return mHead('Mobility Test', 'Screen your main joints — mark what you can do comfortably.') +
      '<div class="card" style="max-width:680px">' + drills.map(function (drill, i) {
        return '<div class="follow-row"><div style="flex:1;min-width:200px"><strong>' + drill[0] + '</strong><div style="color:var(--ink-2);font-size:.88rem">' + drill[1] + '</div></div>' +
        '<span class="seg mob-seg"><button class="on">Pass</button><button>Tight</button><button>Pain</button></span></div>';
      }).join('') +
      '<button class="btn primary" style="margin-top:1rem" data-act-m="mob-save">Save results</button></div>';
    }

    function mWaterCalc() {
      return mHead('Water Intake Calculator', 'Your personal daily water target.') +
      '<div class="card" style="max-width:640px"><form id="wc-form" style="display:grid;gap:.85rem">' +
      '<div><label class="field">Body weight (kg)</label><input class="input" id="wc-w" type="number" value="86" min="1" /></div>' +
      '<div><label class="field">Activity level</label><select class="input" id="wc-a"><option value="0">Sedentary (+0 ml)</option><option value="350" selected>Moderate training (+350 ml)</option><option value="700">Intense training (+700 ml)</option></select></div>' +
      '<button class="btn primary" type="submit">Calculate</button><div id="wc-out"></div></form>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.8rem">Formula: 35 ml per kg of body weight, plus extra for training.</p></div>';
    }

    function mCalc(kind) {
      var isBmr = kind === 'bmr';
      return mHead(isBmr ? 'BMR Calculator' : 'Mifflin Calc', isBmr ? 'Your basal metabolic rate — calories your body burns at rest.' : 'Mifflin-St Jeor equation: your maintenance calories and TDEE.') +
      '<div class="card" style="max-width:640px"><form class="calc-form" data-kind="' + kind + '" style="display:grid;gap:.85rem">' +
      '<div><label class="field">Gender</label><select class="input cf-g"><option value="m">Male</option><option value="f">Female</option></select></div>' +
      '<div class="grid c3" style="gap:.85rem"><div><label class="field">Age</label><input class="input cf-age" type="number" value="32" min="1" /></div>' +
      '<div><label class="field">Weight (kg)</label><input class="input cf-w" type="number" value="86" min="1" /></div>' +
      '<div><label class="field">Height (cm)</label><input class="input cf-h" type="number" value="178" min="1" /></div></div>' +
      (isBmr ? '' : '<div><label class="field">Activity level</label><select class="input cf-act"><option value="1.2">Sedentary ×1.2</option><option value="1.375">Light ×1.375</option><option value="1.55" selected>Moderate ×1.55</option><option value="1.725">Active ×1.725</option><option value="1.9">Athlete ×1.9</option></select></div>') +
      '<button class="btn primary" type="submit">Calculate</button><div class="cf-out"></div></form></div>';
    }

    function mRecipes() {
      var cats = ['All', 'Chicken', 'Beef', 'Seafood', 'Breakfast', 'Vegetarian', 'Snacks'];
      var query = S.recipeQ.toLowerCase();
      var matches = RECIPES.filter(function (recipe) {
        return (S.recipeCat === 'All' || recipe.cat === S.recipeCat) && (!query || recipe.n.toLowerCase().indexOf(query) > -1);
      });
      var cards = matches.map(function (recipe) {
        return '<div class="card recipe-card"><div class="recipe-thumb" style="background:linear-gradient(135deg,' + recipe.col + ',' + recipe.col + 'cc)">' + esc(recipe.n.split(' ').map(function (word) { return word[0]; }).slice(0, 2).join('')) + '</div>' +
        '<div class="body"><h3>' + esc(recipe.n) + '</h3><div class="recipe-meta">' +
        '<span class="badge green">' + recipe.kcal + ' kcal</span><span class="badge grey">P ' + recipe.p + 'g</span><span class="badge grey">C ' + recipe.c + 'g</span><span class="badge grey">F ' + recipe.f + 'g</span><span class="badge blue">' + recipe.min + ' min</span></div>' +
        '<button class="btn sm" style="margin-top:.8rem" data-act-m="recipe-add" data-n="' + esc(recipe.n) + '">Add to today</button></div></div>';
      }).join('');
      return mHead('Recipes', 'Recipe database — 2,014 recipes. Food is the priority: search by name or filter by category.') +
      '<div class="card" style="margin-bottom:1rem"><div class="filter-row"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
      '<input class="input" id="recipe-q" type="text" placeholder="Search 2,014 recipes..." value="' + esc(S.recipeQ) + '" /></div>' +
      cats.map(function (category) { return '<button class="chip' + (S.recipeCat === category ? ' on' : '') + '" data-rcat="' + category + '">' + category + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="recipe-grid">' + (cards || '<div class="card">No recipes match your search.</div>') + '</div>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.9rem">Showing ' + matches.length + ' of 2,014 recipes.</p>';
    }

    function mVideos() {
      var own = [
        ['Barbell Bench Press — Form Guide', 'Filmed by our team', '4:32'],
        ['Squat Depth & Bracing', 'Filmed by our team', '6:10'],
        ['Deadlift Setup Step by Step', 'Filmed by our team', '5:47'],
        ['Leg Press Foot Placement', 'Filmed by our team', '3:58']
      ];
      return mHead('Exercise Videos', 'Technique videos filmed by our own team, plus selected YouTube tutorials.') +
      '<div class="section-label" style="margin-top:0">FILMED BY OUR TEAM</div><div class="grid c2">' +
      own.map(function (video) {
        return '<div class="card"><div class="video-frame"><div><button class="play" data-act-m="play-vid" aria-label="Play ' + esc(video[0]) + '">' + I.play + '</button><div style="font-weight:700">' + esc(video[0]) + '</div><div style="font-size:.83rem;opacity:.75">' + video[1] + ' · ' + video[2] + '</div></div></div></div>';
      }).join('') + '</div>' +
      '<div class="section-label">YOUTUBE TUTORIALS</div><div class="grid c2">' +
      '<div class="card"><iframe class="video-embed" src="https://www.youtube-nocookie.com/embed/IODxDxX7oiA" title="Push-up tutorial on YouTube" loading="lazy" allowfullscreen></iframe><h3 style="margin-top:.7rem">Push-Up Tutorial</h3><p style="color:var(--ink-2);font-size:.88rem">YouTube embed — full technique breakdown.</p></div>' +
      '<div class="card"><iframe class="video-embed" src="https://www.youtube-nocookie.com/embed/UBMk30rjy0o" title="Workout tutorial on YouTube" loading="lazy" allowfullscreen></iframe><h3 style="margin-top:.7rem">Full Workout Tutorial</h3><p style="color:var(--ink-2);font-size:.88rem">YouTube embed — follow-along session.</p></div></div>';
    }

    function mPrograms() {
      var progs = [
        ['Push / Pull / Legs', '5 days/week · 12 weeks · Advanced', 50],
        ['Upper / Lower Split', '4 days/week · 8 weeks · Intermediate', 0],
        ['Full Body Foundations', '3 days/week · 6 weeks · Beginner', 100],
        ['Home Workout — No Equipment', '4 days/week · 8 weeks · All levels', 25]
      ];
      return mHead('Workout Programs', 'Programs assigned by your coach.') +
      '<div class="grid c2">' + progs.map(function (program) {
        return '<div class="card"><h3>' + program[0] + '</h3><p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .8rem">' + program[1] + '</p>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + program[2] + '%"></div></div>' +
        '<p style="font-size:.83rem;color:var(--ink-3);margin:.45rem 0 .9rem">' + (program[2] === 100 ? 'Completed' : program[2] === 0 ? 'Not started' : program[2] + '% complete') + '</p>' +
        '<button class="btn ' + (program[2] > 0 && program[2] < 100 ? 'primary' : '') + '" data-member="workout">' + (program[2] === 100 ? 'Review program' : program[2] === 0 ? 'Start program' : 'Continue') + '</button></div>';
      }).join('') + '</div>';
    }

    function mBuilder() {
      var exs = ['Barbell Bench Press', 'Squat', 'Deadlift', 'Overhead Press', 'Barbell Row', 'Leg Press', 'Lat Pulldown', 'Bicep Curl', 'Triceps Pushdown', 'Plank'];
      return mHead('Workout Builder', 'Build your own session — pick exercises, sets and reps.') +
      '<div class="card" style="max-width:720px"><div id="builder-list">' +
      exs.map(function (exercise) {
        return '<div class="kv"><span>' + exercise + '</span><span style="display:flex;gap:.4rem;align-items:center"><select class="input b-sets" style="width:86px" aria-label="Sets"><option>3 sets</option><option>4 sets</option><option>5 sets</option></select><select class="input b-reps" style="width:92px" aria-label="Reps"><option>8 reps</option><option>10 reps</option><option>12 reps</option><option>15 reps</option></select><button class="btn sm" data-act-m="b-add" data-n="' + exercise + '">Add</button></span></div>';
      }).join('') + '</div>' +
      '<h3 style="margin-top:1.2rem">Your session</h3><div id="builder-out"><p style="color:var(--ink-3);font-size:.9rem">No exercises added yet.</p></div>' +
      '<button class="btn primary" style="margin-top:1rem" data-act-m="b-save">Save as my workout</button></div>';
    }

    function mMealPlans() {
      var plans = [
        ['Balanced — 2,200 kcal', 'Your current plan · P 165g · C 220g · F 73g', true],
        ['Fat Loss — 1,800 kcal', 'P 170g · C 150g · F 58g', false],
        ['Muscle Gain — 2,800 kcal', 'P 190g · C 330g · F 80g', false],
        ['Low Carb — 1,900 kcal', 'P 175g · C 90g · F 92g', false]
      ];
      return mHead('Meal Plans', 'ZF Coaching meal plans set by your nutrition coach.') +
      '<div class="grid c2">' + plans.map(function (mealPlan) {
        return '<div class="card"><h3>' + mealPlan[0] + '</h3><p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .9rem">' + mealPlan[1] + '</p>' +
        (mealPlan[2] ? '<span class="badge green">Current plan</span>' : '<button class="btn sm" data-act-m="plan-ask">Ask coach to switch</button>') + '</div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">A day on your current plan</h3>' +
      [['Breakfast', 'Protein Pancakes + Greek yogurt', '690 kcal'], ['Lunch', 'Grilled Chicken Shawarma Bowl', '520 kcal'], ['Snack', 'Chocolate Protein Smoothie', '290 kcal'], ['Dinner', 'Baked Salmon with Herbs + rice', '700 kcal']].map(function (meal) {
        return '<div class="kv"><span><strong>' + meal[0] + '</strong> — ' + meal[1] + '</span><b>' + meal[2] + '</b></div>';
      }).join('') + '</div>';
    }

    function mProgress() {
      return mHead('Progress', 'Weight and measurements tracking.') +
      '<div class="grid c4">' +
        statCard('Weight', '86.4 kg', '−3.6 kg in 8 weeks') +
        statCard('Waist', '94 cm', '−5 cm') +
        statCard('Chest', '108 cm', '+2 cm') +
        statCard('Body fat', '18.5%', '−2.1%') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">Measurements</h3>' +
      [['Weight', '90.0 kg', '86.4 kg'], ['Waist', '99 cm', '94 cm'], ['Hips', '104 cm', '101 cm'], ['Chest', '106 cm', '108 cm'], ['Arm', '38 cm', '39.5 cm'], ['Thigh', '62 cm', '60 cm']].map(function (measurement) {
        return '<div class="kv"><span>' + measurement[0] + '</span><span>Start: <b>' + measurement[1] + '</b> · Now: <b>' + measurement[2] + '</b></span></div>';
      }).join('') +
      '<button class="btn" style="margin-top:1rem" data-member="weight">Open Weight Tracker</button></div>';
    }

    function mMessages() {
      return mHead('Messages', 'Chat with your coach inside the app.') +
      '<div class="chat-shell" style="grid-template-columns:1fr;min-height:420px"><div class="chat-main">' +
      '<div class="head"><span class="avatar">CK</span><div><div style="font-weight:700">Coach Karim</div><div style="font-size:.78rem;color:var(--ink-3)">online</div></div>' +
      '<a class="btn sm wa" style="margin-left:auto" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + ' WhatsApp</a></div>' +
      '<div class="chat-body" id="m-chat-body">' +
      '<div class="bubble out">Hi coach, I finished Push Day. Bench felt strong today.<span class="tm">10:02 ✓✓</span></div>' +
      '<div class="bubble in">Great work. Add 2.5 kg next week and send me your diet check-in tonight.<span class="tm">10:15</span></div></div>' +
      '<form class="chat-input" id="m-chat-form"><input class="input" id="m-chat-text" type="text" placeholder="Type a message" autocomplete="off" /><button class="btn primary" type="submit">Send</button></form>' +
      '</div></div>';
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

    function mQuizzes() {
      return mHead('Quizzes', 'Your check-in quizzes keep your plans up to date.') +
      '<div class="grid c2">' +
      '<div class="card"><h3>Weekly check-in quiz</h3><p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 1rem">How was your week?</p>' +
      '<form id="quiz-form" style="display:grid;gap:.85rem">' +
      '<div><label class="field">How many workouts did you complete?</label><select class="input"><option>5 of 5</option><option>4 of 5</option><option>3 of 5</option><option>Less than 3</option></select></div>' +
      '<div><label class="field">How well did you follow the diet?</label><select class="input"><option>90–100%</option><option>70–89%</option><option>50–69%</option><option>Under 50%</option></select></div>' +
      '<div><label class="field">Energy &amp; recovery (1–10)</label><input class="input" type="number" min="1" max="10" value="8" /></div>' +
      '<div><label class="field">Anything your coach should know?</label><textarea class="input" rows="3" placeholder="Notes for your coach..."></textarea></div>' +
      '<button class="btn primary" type="submit">Submit check-in</button></form></div>' +
      '<div class="card"><h3 style="margin-bottom:.5rem">Quiz history</h3>' +
      [['First Quiz — W&D', 'COMPLETED'], ['Workout Update — Week 6', 'COMPLETED'], ['Diet Update — Week 6', 'COMPLETED'], ['Workout Update — Week 7', 'Pending'], ['Diet Update — Week 7', 'Pending']].map(function (quiz) {
        return '<div class="kv"><span>' + quiz[0] + '</span>' + statusBadge(quiz[1]) + '</div>';
      }).join('') + '</div></div>';
    }

    var builderSession = [];
    function bindMemberPage() {
      document.querySelectorAll('a[data-member]').forEach(function (link) {
        link.addEventListener('click', function (event) { event.preventDefault(); });
      });
      document.querySelectorAll('[data-rcat]').forEach(function (button) {
        button.addEventListener('click', function () { S.recipeCat = button.getAttribute('data-rcat'); renderMember(); });
      });
      var rq = document.getElementById('recipe-q');
      if (rq) rq.addEventListener('input', function () {
        S.recipeQ = rq.value; var grid = document.querySelector('.recipe-grid');
        if (grid) { renderMember(); var nq = document.getElementById('recipe-q'); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } }
      });
      document.querySelectorAll('.st-form').forEach(function (f) {
        f.addEventListener('submit', function (event) {
          event.preventDefault();
          var liftedWeight = parseFloat(f.querySelector('.st-w').value) || 0;
          var reps = parseFloat(f.querySelector('.st-r').value) || 0;
          var bw = parseFloat(f.querySelector('.st-bw').value) || 1;
          var rm = liftedWeight * (1 + reps / 30);
          var ratio = rm / bw;
          var kind = f.getAttribute('data-test');
          var bands = kind === 'bench' ? [1.25, 1.0, 0.8] : [2.3, 1.9, 1.5];
          var rating = ratio >= bands[0] ? 'Excellent' : ratio >= bands[1] ? 'Good' : ratio >= bands[2] ? 'Average' : 'Below average';
          f.querySelector('.st-out').innerHTML = '<div style="background:var(--green-soft);border-radius:10px;padding:.8rem 1rem;margin-top:.4rem"><strong>Estimated 1RM: ' + rm.toFixed(1) + ' kg</strong><br /><span style="font-size:.88rem">Ratio to body weight: ' + ratio.toFixed(2) + ' — ACSM rating: <strong>' + rating + '</strong></span></div>';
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
          var resultHtml = '<div style="background:var(--green-soft);border-radius:10px;padding:.8rem 1rem;margin-top:.4rem"><strong>BMR: ' + Math.round(bmr) + ' kcal/day</strong>';
          if (f.getAttribute('data-kind') === 'mifflin') {
            var act = parseFloat(f.querySelector('.cf-act').value) || 1.55;
            var tdee = bmr * act;
            resultHtml += '<br /><span style="font-size:.9rem">TDEE (maintenance): <strong>' + Math.round(tdee) + ' kcal/day</strong> · Fat loss: <strong>' + Math.round(tdee - 500) + '</strong> · Muscle gain: <strong>' + Math.round(tdee + 300) + '</strong></span>';
          }
          resultHtml += '</div>';
          f.querySelector('.cf-out').innerHTML = resultHtml;
        });
      });
      var wf = document.getElementById('wc-form');
      if (wf) wf.addEventListener('submit', function (event) {
        event.preventDefault();
        var weightKg = parseFloat(document.getElementById('wc-w').value) || 0;
        var extra = parseFloat(document.getElementById('wc-a').value) || 0;
        var total = Math.round(weightKg * 35 + extra);
        document.getElementById('wc-out').innerHTML = '<div style="background:var(--blue-soft);border-radius:10px;padding:.8rem 1rem;margin-top:.4rem"><strong>Your daily target: ' + total.toLocaleString() + ' ml (' + (total / 1000).toFixed(2) + ' L)</strong></div>';
      });
      var coop = document.getElementById('coop-form');
      if (coop) coop.addEventListener('submit', function (event) {
        event.preventDefault();
        var distanceMeters = parseFloat(document.getElementById('coop-d').value) || 0;
        var vo2 = (distanceMeters - 504.9) / 44.73;
        document.getElementById('coop-out').innerHTML = '<div style="background:var(--green-soft);border-radius:10px;padding:.8rem 1rem;margin-top:.4rem"><strong>VO₂ max estimate: ' + vo2.toFixed(1) + ' ml/kg/min</strong></div>';
      });
      var df = document.getElementById('diet-form');
      if (df) df.addEventListener('submit', function (event) {
        event.preventDefault();
        var custom = document.getElementById('de-custom').value.trim();
        var recipeName = document.getElementById('de-recipe').value;
        var grams = parseFloat(document.getElementById('de-grams').value) || 100;
        var rec = RECIPES.filter(function (recipe) { return recipe.n === recipeName; })[0];
        if (custom) S.meals.push({ name: custom + ' (' + document.getElementById('de-meal').value + ')', kcal: Math.round(grams * 1.8), p: 12, c: 14, f: 6 });
        else if (rec) S.meals.push({ name: rec.n, kcal: Math.round(rec.kcal * grams / 100 * 2.2), p: rec.p, c: rec.c, f: rec.f });
        toast('Diet entry added.'); S.memberPage = 'diet'; renderMember();
      });
      var wform = document.getElementById('weight-form');
      if (wform) wform.addEventListener('submit', function (event) { event.preventDefault(); toast('Weight logged for today.'); });
      var qf = document.getElementById('quiz-form');
      if (qf) qf.addEventListener('submit', function (event) { event.preventDefault(); toast('Check-in submitted. Your coach will review it today.'); });
      var mf = document.getElementById('m-chat-form');
      if (mf) {
        var mb = document.getElementById('m-chat-body'); if (mb) mb.scrollTop = mb.scrollHeight;
        mf.addEventListener('submit', function (event) {
          event.preventDefault();
          var text = document.getElementById('m-chat-text').value.trim(); if (!text) return;
          var mb2 = document.getElementById('m-chat-body');
          var bubble = document.createElement('div'); bubble.className = 'bubble out'; bubble.innerHTML = esc(text) + '<span class="tm">Now ✓✓</span>';
          mb2.appendChild(bubble); document.getElementById('m-chat-text').value = ''; mb2.scrollTop = mb2.scrollHeight;
          setTimeout(function () {
            var reply = document.createElement('div'); reply.className = 'bubble in'; reply.innerHTML = 'Noted — keep it up!<span class="tm">Now</span>';
            mb2.appendChild(reply); mb2.scrollTop = mb2.scrollHeight;
          }, 1300);
        });
      }
      document.querySelectorAll('[data-act-m]').forEach(function (button) {
        button.addEventListener('click', function () {
          var act = button.getAttribute('data-act-m');
          if (act === 'water') { S.waterMl += parseInt(button.getAttribute('data-ml'), 10); renderMember(); }
          else if (act === 'water-reset') { S.waterMl = 0; renderMember(); }
          else if (act === 'ex-done') { button.outerHTML = '<span class="badge green">Done</span>'; toast('Exercise marked done.'); }
          else if (act === 'finish-wo') toast('Workout finished — great work! Your coach can see it now.');
          else if (act === 'scan-run') {
            var scanResult = document.getElementById('scan-result');
            if (scanResult) scanResult.innerHTML = '<div style="background:var(--green-soft);border-radius:10px;padding:.9rem 1rem;margin-top:1rem"><strong>Scanned: Grilled chicken with rice</strong><br /><span style="font-size:.9rem">540 kcal · Protein 48g · Carbs 52g · Fat 12g</span><br /><button class="btn sm primary" style="margin-top:.6rem" id="scan-add">Add to today\'s diet</button></div>';
            var add = document.getElementById('scan-add');
            if (add) add.addEventListener('click', function () { S.meals.push({ name: 'Grilled chicken with rice (scanned)', kcal: 540, p: 48, c: 52, f: 12 }); toast('Added to today\'s diet.'); });
          }
          else if (act === 'physique-upload') toast('Choose front, side and back photos to upload.');
          else if (act === 'play-vid') toast('Video is loading…');
          else if (act === 'mob-save') toast('Mobility results saved.');
          else if (act === 'plan-ask') toast('Request sent to your coach.');
          else if (act === 'recipe-add') {
            var rec = RECIPES.filter(function (recipe) { return recipe.n === button.getAttribute('data-n'); })[0];
            if (rec) { S.meals.push({ name: rec.n, kcal: rec.kcal, p: rec.p, c: rec.c, f: rec.f }); toast(rec.n + ' added to today\'s diet.'); }
          }
          else if (act === 'b-add') {
            var card = button.closest('.kv');
            var sets = card.querySelector('.b-sets').value, reps = card.querySelector('.b-reps').value;
            builderSession.push(button.getAttribute('data-n') + ' — ' + sets + ' × ' + reps);
            document.getElementById('builder-out').innerHTML = builderSession.map(function (exerciseName) { return '<div class="kv"><span>' + esc(exerciseName) + '</span><span class="badge green">Added</span></div>'; }).join('');
          }
          else if (act === 'b-save') { toast(builderSession.length ? 'Workout saved to your programs.' : 'Add at least one exercise first.'); builderSession = []; }
        });
      });
      document.querySelectorAll('.mob-seg button').forEach(function (button) {
        button.addEventListener('click', function () {
          var seg = button.closest('.seg'); seg.querySelectorAll('button').forEach(function (sibling) { sibling.classList.remove('on'); }); button.classList.add('on');
        });
      });
    }

    // Entering the member app from the admin console must keep a way back.
    var _goMember = goMember;
    goMember = function (page) {
      S.fromAdmin = (S.role === 'admin');
      _goMember(page);
    };

    renderLogin();
