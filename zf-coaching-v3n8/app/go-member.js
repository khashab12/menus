// The wrapper that keeps goMember working after the split.
    var _goMember = goMember;
    goMember = function (page) {
      S.fromAdmin = (S.role === 'admin');
      _goMember(page);
    };

    /* the data layer boots the app: it checks the session, then shows the
       sign-in screen or the console. */
