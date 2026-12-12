    function pageMealPlans() {
      return '<div class="page-head"><div><h1>Meal Plans</h1><p class="sub">Meal Plan Templates — the diet plans you assign to members, built from the recipes database.</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="recipes">' + ic('book') + ' Recipes</button></div>' +
        '<div class="card" style="margin-bottom:1rem"><div class="filter-row">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="plan-q" type="text" placeholder="Search meal plans..." value="' + esc(S.planQ || '') + '" /></div>' +
          '<span style="flex:1"></span>' +
          '<button class="btn primary" data-act="create-plan">' + ic('plus') + ' Create Meal Plan</button>' +
        '</div></div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="plan-tbody" aria-label="Select all meal plans" /></th><th>Meal Plan (' + MEALPLANS.length + ')</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th><th>Members</th><th class="col-actions">…</th>' +
        '</tr></thead><tbody id="plan-tbody">' + planRowsHtml() + '</tbody></table></div>' +
        '<p id="plan-count" style="color:var(--ink-3);font-size:.83rem;margin-top:.7rem">' + planCountText() + '</p>';
    }

    function pageMealPlan() {
      var mealPlan = MEALPLANS[S.planIdx];
      if (!mealPlan) return pageMealPlans();
      var meals = mealPlan.meals.length ? mealPlan.meals.map(function (meal) {
        return '<div class="kv"><span><strong>' + esc(meal[0]) + '</strong> — ' + esc(meal[1]) + '<br /><small style="color:var(--ink-3)">P ' + meal[3] + 'g · C ' + meal[4] + 'g · F ' + meal[5] + 'g</small></span><b>' + meal[2] + ' kcal</b></div>';
      }).join('') : '<p style="color:var(--ink-2)">No meals yet. Add meals from the Recipes database.</p>';
      return '<button class="btn ghost sm" data-admin="mealplans" style="margin-bottom:1rem;padding-left:0">← Back to Meal Plans</button>' +
      '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><h1 style="font-size:1.4rem;flex:1;min-width:200px">' + esc(mealPlan.n) + '</h1>' +
        '<span class="badge green">' + mealPlan.kcal.toLocaleString() + ' kcal / day</span><span class="badge blue">' + mealPlan.members + ' members</span></div>' +
        '<p style="color:var(--ink-2);font-size:.92rem;margin-top:.55rem">' + esc(mealPlan.desc) + '</p>' +
        '<div class="grid c3" style="gap:.4rem;margin-top:1rem;max-width:520px">' +
          '<div class="macro"><div class="v">' + mealPlan.p + 'g</div><div class="l">Protein</div></div>' +
          '<div class="macro"><div class="v">' + mealPlan.c + 'g</div><div class="l">Carbs</div></div>' +
          '<div class="macro"><div class="v">' + mealPlan.f + 'g</div><div class="l">Fat</div></div></div>' +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem"><button class="btn primary sm" data-admin="users">Assign to a member</button>' +
        '<button class="btn sm" data-admin="recipes">Open Recipes</button></div></div>' +
      '<div class="card"><h3 style="margin-bottom:.5rem">A day on this plan</h3>' + meals + '</div>';
    }


    function pageRecipesAdmin() {
      var cats = ['All', 'Chicken', 'Beef', 'Seafood', 'Breakfast', 'Vegetarian', 'Snacks'];
      return '<div class="page-head"><div><h1>Recipes</h1><p class="sub">The recipes database your meal plans are built from — 2,014 recipes. Food is the priority.</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="mealplans">' + ic('food') + ' Meal Plans</button></div>' +
        '<div class="card" style="margin-bottom:1rem"><div class="filter-row"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="nut-q" type="text" placeholder="Search 2,014 recipes..." value="' + esc(S.nutQ) + '" /></div>' +
        '</div><div class="chip-row" style="margin-top:.8rem">' +
        cats.map(function (category) { return '<button class="chip' + (S.nutCat === category ? ' on' : '') + '" data-nutcat="' + category + '">' + category + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="nut-tbody" aria-label="Select all recipes" /></th><th>Recipe (' + RECIPES.length + ')</th><th>Category</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th><th>Time</th>' +
        '</tr></thead><tbody id="nut-tbody">' + nutRowsHtml() + '</tbody></table></div>' +
        '<p id="nut-count" style="color:var(--ink-3);font-size:.83rem;margin-top:.7rem">' + nutCountText() + '</p>';
    }

    function createPlanModal() {
      openModal(modalHead('Create Meal Plan') +
      '<form id="cpl-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Plan name</label><input class="input" id="cpl-name" required placeholder="e.g. Maintenance — 2,400 kcal" /></div>' +
        '<div class="grid c4" style="gap:.85rem"><div><label class="field">Calories</label><input class="input" id="cpl-kcal" type="number" min="0" value="2400" /></div>' +
        '<div><label class="field">Protein (g)</label><input class="input" id="cpl-p" type="number" min="0" value="170" /></div>' +
        '<div><label class="field">Carbs (g)</label><input class="input" id="cpl-c" type="number" min="0" value="260" /></div>' +
        '<div><label class="field">Fat (g)</label><input class="input" id="cpl-f" type="number" min="0" value="75" /></div></div>' +
        '<div><label class="field">Description</label><textarea class="input" id="cpl-desc" rows="3" placeholder="Who is this plan for?"></textarea></div>' +
        '<button class="btn primary" type="submit">Create meal plan</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">The plan is created empty — open it and add meals from the Recipes database, then assign it to members from User Management.</p></form>');
      document.getElementById('cpl-form').addEventListener('submit', function (event) {
        event.preventDefault();
        MEALPLANS.unshift({ n: document.getElementById('cpl-name').value.trim(), kcal: parseInt(document.getElementById('cpl-kcal').value, 10) || 0, p: parseInt(document.getElementById('cpl-p').value, 10) || 0, c: parseInt(document.getElementById('cpl-c').value, 10) || 0, f: parseInt(document.getElementById('cpl-f').value, 10) || 0, members: 0, desc: document.getElementById('cpl-desc').value.trim() || 'New meal plan.', meals: [] });
        closeModal(); S.adminPage = 'mealplans'; renderAdmin(); toast('Meal plan created.');
      });
    }

    function planFiltered() {
      var query = (S.planQ || '').toLowerCase();
      return MEALPLANS.map(function (mealPlan, i) { return { p: mealPlan, i: i }; })
        .filter(function (entry) { return !query || entry.p.n.toLowerCase().indexOf(query) > -1; });
    }

    function planCountText() { return countLine(planFiltered().length, MEALPLANS.length, 'meal plans'); }

    function planRowsHtml() {
      var rows = planFiltered();
      if (!rows.length) return '<tr><td colspan="8" style="text-align:center;color:var(--ink-3);padding:1.4rem">No meal plans match your search.</td></tr>';
      return rows.map(function (entry) {
        var mealPlan = entry.p;
        return '<tr><td data-l="Select"><input type="checkbox" aria-label="Select ' + esc(mealPlan.n) + '" /></td>' +
          '<td data-l="Meal Plan"><div class="u-name">' + esc(mealPlan.n) + '</div><div class="u-mail">' + esc(mealPlan.desc) + '</div></td>' +
          '<td data-l="Calories"><span class="badge green">' + mealPlan.kcal.toLocaleString() + ' kcal</span></td>' +
          '<td data-l="Protein">' + mealPlan.p + 'g</td>' +
          '<td data-l="Carbs">' + mealPlan.c + 'g</td>' +
          '<td data-l="Fat">' + mealPlan.f + 'g</td>' +
          '<td data-l="Members"><span class="badge blue">' + mealPlan.members + ' members</span></td>' +
          '<td class="col-actions" data-l="Actions"><button class="btn primary sm" data-act="view-plan" data-i="' + entry.i + '">Open</button></td></tr>';
      }).join('');
    }

    function nutFiltered() {
      var query = S.nutQ.toLowerCase();
      return RECIPES.filter(function (recipe) {
        return (S.nutCat === 'All' || recipe.cat === S.nutCat) && (!query || recipe.n.toLowerCase().indexOf(query) > -1);
      });
    }

    function nutCountText() { return countLine(nutFiltered().length, RECIPES.length, 'recipes') + ' loaded · 2,014 in the full database'; }

    function nutRowsHtml() {
      var matches = nutFiltered();
      if (!matches.length) return '<tr><td colspan="8" style="text-align:center;color:var(--ink-3);padding:1.4rem">No recipes match your search.</td></tr>';
      return matches.map(function (recipe) {
        return '<tr><td data-l="Select"><input type="checkbox" aria-label="Select ' + esc(recipe.n) + '" /></td>' +
          '<td data-l="Recipe"><div class="u-name">' + esc(recipe.n) + '</div></td>' +
          '<td data-l="Category"><span class="badge purple">' + esc(recipe.cat) + '</span></td>' +
          '<td data-l="Calories"><span class="badge green">' + recipe.kcal + ' kcal</span></td>' +
          '<td data-l="Protein">' + recipe.p + 'g</td>' +
          '<td data-l="Carbs">' + recipe.c + 'g</td>' +
          '<td data-l="Fat">' + recipe.f + 'g</td>' +
          '<td data-l="Time"><span class="badge blue">' + recipe.min + ' min</span></td></tr>';
      }).join('');
    }
