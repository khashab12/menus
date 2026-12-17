// The difficulty screen: one card per level, the exercises under it, and the two
// vocabulary managers it opens. The rest of this screen (the level editor, the
// taxonomy manager, the level's label) already lives in features/library/screen.js.
    function pageDifficulty() {
      return '<div class="page-head"><div><h1>' + tr('diff.title') + '</h1>' +
        '<p class="sub">' + tr('diff.subtitle') + '</p></div>' +
        '<div class="spacer"></div><button class="btn" data-act="manage-muscles">' + tr('diff.manageMuscles') + '</button>' +
        '<button class="btn" data-act="manage-categories">' + tr('diff.manageCategories') + '</button></div>' +
        '<div class="grid c2">' + DIFFICULTY_LEVELS.map(function (level, levelIdx) {
          var list = EXERCISES_LIB.map(function (e, i) { return { e: e, i: i }; }).filter(function (r) { return r.e.difficulty === level; });
          return '<div class="card"><div class="u-d-flex_gap-_6rem_ai-center_fw-wrap"><h3 class="u-flex-1">' + esc(diffLevelLabel(level)) + '</h3>' +
            '<span class="badge blue">' + countLabel(list.length, 'exercise') + '</span>' +
            '<button class="btn sm" data-act="difficulty-level-edit" data-i="' + levelIdx + '">' + tr('diff.editLevel') + '</button></div>' +
            '<div style="margin-top:.7rem;display:grid;gap:.35rem">' +
            (list.length ? list.map(function (r) {
              return '<div class="kv"><span>' + esc(r.e.n) + ' <span class="u-c-ink-3">· ' + esc(muscleLabel(r.e.muscle)) + '</span></span>' +
                '<button class="btn ghost sm" data-act="difficulty-edit" data-i="' + r.i + '">' + tr('label.edit') + '</button></div>';
            }).join('') : '<p class="u-c-ink-3_fs-_88rem">' + tr('diff.empty') + '</p>') +
            '</div><div style="display:flex;gap:.5rem;margin-top:.8rem;flex-wrap:wrap">' +
            '<button class="btn sm primary" data-act="difficulty-add" data-v="' + esc(level) + '">+ ' + tr('diff.addHere') + '</button>' +
            '<button class="btn sm" data-act="difficulty-open" data-v="' + esc(level) + '">' + tr('diff.openInLibrary') + '</button></div></div>';
        }).join('') + '</div>';
    }
