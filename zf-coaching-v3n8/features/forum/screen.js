// Forum: the community screen and the on-demand sessions screen beside it.
// The code is unchanged; only the file it lives in moved.

    function pageOndemand() {
      var tab = S.ondemandTab || 'resources';
      var labels = { resources: tr('pages.ondemand.resources'), workouts: tr('pages.ondemand.workouts'), programs: tr('pages.ondemand.programs') };
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.ondemand.title') + '</h1></div></div>' +
        '<div style="display:flex;justify-content:center;margin-bottom:1.2rem"><span class="ev-seg">' +
          Object.keys(labels).map(function (k) {
            return '<button class="' + (tab === k ? 'on' : '') + '" data-ondemand-tab="' + k + '">' + labels[k] + '</button>';
          }).join('') + '</span></div>' +
        '<div class="card" style="text-align:center;padding:2.4rem 1.4rem">' +
        '<div class="grid c3" style="max-width:640px;margin:0 auto 1.6rem">' +
          '<div class="ev-phone">ZF Coaching<br />' + tr('pages.ondemand.title') + '</div>' +
          '<div class="ev-phone">' + tr('pages.ondemand.workouts') + '</div>' +
          '<div class="ev-phone">' + tr('pages.ondemand.resourceLibrary') + '</div></div>' +
        '<h2 style="margin-bottom:.4rem">' + labels[tab] + '</h2>' +
        '<p style="color:var(--ink-2);max-width:540px;margin:0 auto">' + tr('pages.ondemand.body') + '</p>' +
        '<button class="btn primary" style="margin-top:1.4rem;min-width:220px" data-act="trial">' + tr('pages.ondemand.trial') + '</button></div>';
    }

    function pageForums() {
      if (!FORUMS.length) {
        return '<div class="page-head"><div><h1>' + tr('nav.communityForums') + '</h1><p class="sub">' + tr('forums.noneYet') + '</p></div>' +
          '<div class="spacer"></div><button class="btn primary" data-act="create-forum">+ ' + tr('forums.createNew') + '</button></div>' +
          '<div class="card ev-empty"><h3>' + tr('forums.createFirst') + '</h3><p style="margin-top:.4rem">' + tr('forums.explainer') + '</p></div>';
      }
      S.forumIdx = Math.min(S.forumIdx || 0, FORUMS.length - 1);
      var f = FORUMS[S.forumIdx];
      var tab = S.forumTab || 'discussion';
      var allMembers = USERS.filter(function (u) { return !u.archived; });
      var forumMembers = f.memberChoice === 'Nobody yet' ? [] : allMembers;
      f.members = forumMembers.length;
      var main = tab === 'members'
        ? '<div class="card">' + (forumMembers.length ? forumMembers.map(function (u) {
            return '<div class="follow-row"><div class="avatar ' + u.color + '">' + initials(u.n) + '</div>' +
              '<div style="flex:1"><strong>' + esc(u.n) + '</strong><div style="color:var(--ink-3);font-size:.82rem">' + esc(dataLabel(u.sub)) + '</div></div>' +
              '<span class="badge grey">' + tr('label.member') + '</span></div>';
          }).join('') : '<p class="detail-copy">' + tr('forums.noMembers') + '</p>') + '</div>'
        : '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.7rem;align-items:center">' +
            '<span class="avatar" style="background:var(--ev-blue);color:var(--on-accent)">ZF</span>' +
            '<input class="input" id="forum-post" type="text" placeholder="' + tr('forums.writeSomething') + '" style="border-radius:999px" /></div>' +
            '<input class="input" id="forum-attachment" type="text" placeholder="' + tr('forums.attachmentNote') + '" style="margin-top:.7rem" />' +
            '<div style="display:flex;gap:.6rem;margin-top:.8rem">' +
            '<button class="btn sm" data-act="forum-attach" data-v="Photo/Video">' + tr('forums.photoVideo') + '</button>' +
            '<button class="btn sm" data-act="forum-attach" data-v="Poll">' + tr('forums.poll') + '</button>' +
            '<span style="flex:1"></span><button class="btn primary sm" data-act="forum-post-btn">' + tr('forums.post') + '</button></div></div>' +
          (f.posts.length ? f.posts.map(function (p, postIdx) {
            return '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.65rem;align-items:center">' +
              '<span class="avatar">' + initials(p.who) + '</span><div style="flex:1"><strong>' + esc(p.who) + '</strong>' +
              '<div style="color:var(--ink-3);font-size:.78rem">' + esc(p.when) + '</div></div>' +
              '<button class="btn ghost sm" data-act="forum-post-edit" data-i="' + postIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="forum-post-delete" data-i="' + postIdx + '">' + tr('label.delete') + '</button></div>' +
              '<p style="margin-top:.7rem;color:var(--ink-2)">' + esc(p.text) + '</p>' +
              (p.attachment ? '<p style="margin-top:.55rem"><span class="badge blue">' + esc(p.attachment) + '</span></p>' : '') + '</div>';
          }).join('') : '<div class="card ev-empty"><h3>' + tr('forums.noPosts') + '</h3><p style="margin-top:.4rem">' + tr('forums.writeFirst') + '</p></div>');
      return '<div class="forum-switcher">' + FORUMS.map(function (forum, forumIdx) {
          return '<button class="chip' + (forumIdx === S.forumIdx ? ' on' : '') + '" data-forum-select="' + forumIdx + '">' + esc(forum.n) + '</button>';
        }).join('') + '</div>' +
        '<div class="ev-banner">' +
        '<div style="flex:1;min-width:220px"><h2>' + esc(f.n) + '</h2><p>' + countLabel(f.members, 'member') + '' +
          (f.desc ? ' · ' + esc(f.desc) : '') + '</p></div>' +
        '<button class="btn" data-act="forum-edit" data-i="' + S.forumIdx + '">' + tr('forums.editForum') + '</button>' +
        '<button class="btn" data-act="forum-delete" data-i="' + S.forumIdx + '">' + tr('label.delete') + '</button>' +
        '<button class="btn" data-act="create-forum" title="' + tr('forums.createNew') + '">+ ' + tr('forums.createNew') + '</button>' +
        '<button class="btn black" data-act="forum-invite">+ ' + tr('forums.invite') + '</button></div>' +
        '<div class="tabs" style="margin-bottom:1rem">' +
          '<button class="' + (tab === 'discussion' ? 'on' : '') + '" data-forum-tab="discussion">' + tr('forums.discussion') + '</button>' +
          '<button class="' + (tab === 'members' ? 'on' : '') + '" data-forum-tab="members">' + tr('label.members') + '</button></div>' +
        '<div class="grid forum-layout">' +
        '<div>' + main + '</div>' +
        '<div><div class="card" style="margin-bottom:1rem"><h3 style="margin-bottom:.6rem">' + tr('forums.leaderboard') + '</h3>' +
          allMembers.slice(0, 5).map(function (u, idx) {
            return '<div class="kv"><span>' + (idx + 1) + '. ' + esc(u.n) + '</span><b>' + (12000 - idx * 1400).toLocaleString('en-US') + ' ' + tr('forums.steps') + '</b></div>';
          }).join('') + '</div>' +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('forums.newPosts') + '</h3>' +
          (f.posts.length ? f.posts.slice(0, 3).map(function (p) {
            return '<p style="font-size:.87rem;color:var(--ink-2);margin-bottom:.55rem"><strong style="color:var(--ink)">' + esc(p.who) + '</strong> · ' + esc(p.when) + '<br />' + esc(p.text.slice(0, 70)) + '…</p>';
          }).join('') : '<p class="detail-copy">' + tr('forums.noPostsYet') + '</p>') + '</div></div></div>';
    }
