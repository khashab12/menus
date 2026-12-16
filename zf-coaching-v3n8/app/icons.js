// The icon set, as markup strings.
    var I = {
      grid: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
      users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 15.2c2.3.3 4.1 1.8 4.8 4.3"/></svg>',
      calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
      alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
      chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z"/></svg>',
      follow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 12h-4l-3 8L9 4l-3 8H2"/></svg>',
      help: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3A2.6 2.6 0 1 1 12 12.5V14M12 17.2v.3"/></svg>',
      app: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
      gear: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.14-1.4l2.1-1.63-2-3.46-2.49 1a7 7 0 0 0-2.42-1.4L13.66 2.6h-3.32l-.39 2.51a7 7 0 0 0-2.42 1.4l-2.49-1-2 3.46L5.14 10.6A7 7 0 0 0 5 12c0 .48.05.94.14 1.4L3.04 15l2 3.46 2.49-1a7 7 0 0 0 2.42 1.4l.39 2.54h3.32l.39-2.54a7 7 0 0 0 2.42-1.4l2.49 1 2-3.46-2.1-1.6c.09-.46.14-.92.14-1.4Z"/></svg>',
      target: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
      search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
      wa: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.2L2.1 22l4.9-1.5A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.13 15.06l-.3-.18-3.05.94.98-2.97-.2-.31A8.1 8.1 0 0 1 12.04 3.8Zm-3.1 4c-.17 0-.44.06-.67.31-.22.25-.87.85-.87 2.06 0 1.22.89 2.4 1 2.56.13.17 1.74 2.78 4.36 3.78 2.18.83 2.62.67 3.1.56.47-.11 1.53-.63 1.75-1.24.21-.6.21-1.12.15-1.23-.06-.11-.23-.17-.48-.3l-1.65-.8c-.22-.11-.37-.06-.51.06l-.71.86c-.13.15-.25.17-.46.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.42.25-.39.72-1.3a.55.55 0 0 0-.03-.51c-.06-.11-.48-1.17-.66-1.6-.16-.38-.33-.41-.5-.42Z"/></svg>',
      dumbbell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
      food: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M6 3v18M20 12a5 5 0 0 0-4-4.9V21"/></svg>',
      play: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg>',
      check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
      menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
      home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
      chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
      moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z"/></svg>',
      drop: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3Z"/></svg>',
      steps: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="4.5" r="1.8"/><path d="m10 21 1.5-4.5L9 14l1-4 3-1.5L16 10l2 3M11.5 16.5 8 18l-1 3"/></svg>',
      scan: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/></svg>',
      body: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="2.2"/><path d="M12 8v5M8 21l1.2-5.5M16 21l-1.2-5.5M7 10.5 12 9l5 1.5"/></svg>',
      calc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.5M12 12h.5M15.5 12h.5M8.5 15.5h.5M12 15.5h.5M15.5 15.5h.5"/></svg>',
      card: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>',
      quiz: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 11.5h11M9 16h11M4 11.5h.5M4 16h.5M4 6.5h.5M9 6.5h11"/></svg>',
      logout: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"/></svg>',
      swap: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/></svg>',
      clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
      spark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/><path d="M19 16.5v3M17.5 18h3"/></svg>',
      layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
      book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
      plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
      bell: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>',
      mega: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 14-5v12L3 13v-2Z"/><path d="M7 13v5a2 2 0 0 0 4 0v-3.5"/></svg>',
      clipcheck: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="m9.5 14 2 2 3.5-4"/></svg>',
      rocket: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15c5-3.5 7-8.5 7-12-3.5 0-8.5 2-12 7l-2.5 6.5L12 15Z"/><path d="m5 13-2 6 6-2"/><circle cx="14.5" cy="9.5" r="1.8"/></svg>',
      nodes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M7 7.5 10.5 16M17 7.5 13.5 16M7.4 6h9.2"/></svg>',
      folderplay: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="m10.5 11 4 2.5-4 2.5Z"/></svg>',
      network: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="19" r="2.4"/><path d="m10.8 7  -4.6 9.6M13.2 7l4.6 9.6M7.4 19h9.2"/></svg>',
      store: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7 5.5 3h13L20 7a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0A3.2 3.2 0 0 1 4 7Z"/><path d="M5 10.5V21h14V10.5M9.5 21v-6h5v6"/></svg>',
      panel: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9.5 4v16"/></svg>',
      funnel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8L4 5Z"/></svg>',
      tag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.6 3.6 21 12l-9 9-8.4-8.4V4.2a.6.6 0 0 1 .6-.6h8.4Z"/><circle cx="7.5" cy="7.5" r="1.4"/></svg>',
      dots: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
      eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
      copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      broadcast: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M6 18a9 9 0 0 1 0-12M18 6a9 9 0 0 1 0 12"/></svg>',
      compose: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/></svg>',
      camera: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3v11H4V8Z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
      mic: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
      bookmark: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4-6 4V3.5Z"/></svg>',
      send: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
      phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
      list: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.5M4 12h.5M4 18h.5"/></svg>',
      x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m5 5 14 14M19 5 5 19"/></svg>',
      checkcircle: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/></svg>',
      download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg>',
      chevd: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9.5 6 6 6-6"/></svg>',
      chevl: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6-6 6 6 6"/></svg>',
      chevr: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg>',
      arrowlr: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7 4 11l4 4M16 7l4 4-4 4"/></svg>',
      columns: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/></svg>'

    };
    function ic(n, s) { return I[n] || ''; }

    // No invented address: the account menu shows the brand and the email the
    // owner sets in Settings, and shows nothing where there is nothing.
    var ADMIN_EMAIL = '';
    // No stand-in address for a client who has none on file.
    var MEMBER_EMAIL = '';

    var S = {
      role: null,            // 'admin' | 'member'
      fromAdmin: false,      // member app opened from admin "Open the app"
      adminPage: 'dashboard',
      clientIdx: null,       // member open in the client profile page
      clientId: null,        // id of the client open in the profile screen
      programId: null,       // id of the workout program open
      planId: null,          // id of the meal plan open
      clientTab: 'overview',
      memberPage: 'home',
      // Filled from Settings. Empty until then: a made-up number would look real
      // and would open a chat with a stranger.
      waNumber: '',
      waDisplay: '',
      helpIdx: 0,
      recipeQ: '',
      recipeCat: 'All',
      programIdx: null,      // workout program open in the admin program page
      progWeek: 1,
      planIdx: null,         // meal plan open in the admin meal plan page
      exQ: '',
      exMuscle: 'All',
      nutQ: '',
      nutCat: 'All',
      userQ: '',
      userFilter: 'all',     // member window quick filter: all | just-joined | ending-week | pending-payment | expired | archived
      colVis: {},            // member window column show/hide, key -> false hides the column
      colOrder: null,
      sortKey: 'name',
      sortDir: 1,
      lastActFilter: null,
      lastWoFilter: null,
      exLevel: 'All',
      exTag: 'All',
      exGroupLevel: false,
      woTag: 'All',
      ingSort: 'name',
      ingTag: 'All',
      recipeDiet: 'All',
      courseQ: '',
      docQ: '',
      memberEmail: '',
      potQ: '',              // potential clients search
      potSource: 'All',      // potential clients source filter
      potStatus: 'All',      // potential clients status filter (from flyout nav)
      navMode: 'expanded',   // admin sidebar: 'expanded' full menu | 'pinned' icon rail + subpanel
      subpanelOpen: true,    // pinned subpanel visible (hamburger next to page heading toggles it)
      showMoreSeg: false,    // Clients subpanel "Show more" (Pending segment)
      catFilter: 'All',      // Clients filter pills
      statusFilter: 'All',
      groupFilter: 'All',
      showFilters: true,
      inboxSel: 0,           // selected conversation in Inbox
      inboxChip: 'All',
      forumIdx: 0,
      forumTab: 'discussion',
      bookingTimezone: 'Africa/Cairo (UTC+2)',
      bookingView: 'Week',
      bookingTrainer: 'Trainer: You',
      bookingClient: 'Client: All',
      clientSettingsTab: 'Units',
      memberProfileTab: 'profile',
      formsTab: 'yours',
      quickChecks: {},       // Quick Start Guide checklist state
      waterMl: 1250,
      meals: [
        { name: 'Grilled chicken breast + rice', kcal: 540, p: 48, c: 52, f: 12 },
        { name: 'Greek yogurt + honey + walnuts', kcal: 310, p: 18, c: 28, f: 14 }
      ]
    };

    // The five groups a fresh account starts with. They are the floor, not the
    // list: the screen offers whatever is in the database as well, because a
    // group created in the page used to live in this array only. It vanished on
    // reload and could never be put on a member.
    var DEFAULT_GROUPS = ['Fat Loss', 'Muscle Gain', 'Maintenance', 'List A', 'List B'];
    var GROUPS = DEFAULT_GROUPS.slice();
    function loadClientGroups() {
      return API.get('/api/r/client-groups?all=1').then(function (data) {
        var names = (data.rows || []).map(function (r) { return r.n; }).filter(Boolean);
        GROUPS = names.concat(DEFAULT_GROUPS.filter(function (g) { return names.indexOf(g) < 0; }));
      }, function () { /* the defaults still work if the call fails */ });
    }

    // The welcome form link comes from Settings. It used to be a fixed
    // Microsoft Forms address that was never created, so Copy, Send and the
    // client's own button all handed out a page that does not exist.
    // A share that costs nothing and sends nothing by itself: the coach's own
    // mail app or WhatsApp, with the real app address and the client's own code
    // already in the message. With no code there is nothing to share, so no
    // buttons are drawn.
    function inviteShareFor(member) {
      var code = member && member.code ? String(member.code).trim() : '';
      if (!code) return null;
      var appUrl = APP_URL;
      var name = (member && member.n) ? member.n : 'there';
      var subject = 'Your ZF Coaching invite';
      var body = 'Hello ' + name + ', your ZF Coaching account is ready.\n\n'
        + 'Open ' + appUrl + ', tap "First time here? Use your invite code", enter this email and this code: ' + code
        + ', then choose a password.\n\nThe code works once.';
      var digits = String((member && member.ph) || '').replace(/[^0-9]/g, '');
      return {
        code: code,
        mailto: 'mailto:' + encodeURIComponent((member && member.e) || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body),
        whatsapp: digits ? ('https://wa.me/' + digits + '?text=' + encodeURIComponent(body)) : '',
        body: body
      };
    }
    function inviteShareHtml(member) {
      // No login behind the code means the code opens nothing, so there is
      // nothing to share yet.
      if (member && member.hasAccount === false) {
        return '<span style="font-size:.8rem;color:var(--ink-3)">' + tr('clientUi.noLoginYet') + '</span>';
      }
      var share = inviteShareFor(member);
      if (!share) return '';
      return '<span style="display:flex;gap:.4rem;flex-wrap:wrap">' +
        '<a class="btn sm" href="' + esc(share.mailto) + '">' + tr('auth.inviteByEmail') + '</a>' +
        (share.whatsapp ? '<a class="btn sm wa" href="' + esc(share.whatsapp) + '" target="_blank" rel="noopener">' + tr('auth.inviteByWhatsApp') + '</a>' : '') +
        '</span>';
    }

    function welcomeFormUrl() { return String((typeof SETTINGS !== 'undefined' && SETTINGS && SETTINGS.welcome_form_url) || '').trim(); }
    function welcomeLinkHtml(text, cls) {
      var url = welcomeFormUrl();
      return url
        ? '<a class="' + (cls || '') + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '</a>'
        : '<span class="' + (cls || '') + '" title="' + tr('auth.addWelcomeLink') + '">' + esc(text) + ' ' + tr('clientUi.noLinkSet') + '</span>';
    }

    var DIFFICULTY_LEVELS = ['A · Beginner', 'B · Intermediate', 'C · Advanced', 'D · Expert'];
    // The rows behind those names. The screen edits the names, the tracker saves
    // the rows, so a rename has to land on these objects or nothing is sent.
    var DIFFICULTY_ROWS = [];
    // The values a fresh account starts with. They are the floor, not the list:
    // whatever the admin has stored replaces them, and a value he switched off
    // stops being offered everywhere it used to be.
    var DEFAULT_MUSCLE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Biceps', 'Triceps', 'Glutes', 'Hamstrings', 'Quads', 'Calves', 'Forearms', 'Full Body'];
    var DEFAULT_EXERCISE_CATEGORIES = ['Strength', 'Bodyweight', 'Timed', 'Distance (Long)', 'Distance (Short)'];
    var MUSCLE_GROUPS = DEFAULT_MUSCLE_GROUPS.slice();
    var EXERCISE_CATEGORIES = DEFAULT_EXERCISE_CATEGORIES.slice();
    // The muscle groups and exercise categories the app seeds are stored in
    // English and read in the reader's language; a name a coach adds passes
    // through as he typed it.
    var MUSCLE_KEYS = {
      'Chest': 'label.chest', 'Back': 'label.backMuscle', 'Legs': 'label.legs', 'Shoulders': 'label.shoulders',
      'Shoulder': 'label.shoulders', 'Arms': 'label.arms', 'Core': 'label.core', 'Cardio': 'label.cardio',
      'Biceps': 'label.biceps', 'Triceps': 'label.triceps', 'Glutes': 'label.glutes',
      'Hamstrings': 'label.hamstrings', 'Quads': 'label.quads', 'Calves': 'label.calves',
      'Forearms': 'label.forearms', 'Forearm': 'label.forearms', 'Full Body': 'label.fullBody'
    };
    function muscleLabel(value) { return MUSCLE_KEYS[value] ? tr(MUSCLE_KEYS[value]) : value; }
    var EXERCISE_CATEGORY_KEYS = {
      'Strength': 'label.strength', 'Bodyweight': 'label.bodyweight', 'Timed': 'label.timed',
      'Distance (Long)': 'label.distanceLong', 'Distance (Short)': 'label.distanceShort'
    };
    function exerciseCategoryLabel(value) { return EXERCISE_CATEGORY_KEYS[value] ? tr(EXERCISE_CATEGORY_KEYS[value]) : value; }

    // ---------------------------------------------------------------- fixed lists
    // Every list the admin edits, held in one place on the page. The server keeps
    // one row per value: which list it belongs to, its place in it, and whether it
    // is still offered. A row that is switched off stays in the database, so the
    // records that already use it keep their word, and the screen stops offering
    // it to anyone new.
    var LIST_OPTIONS = {};
    var LIST_OPTIONS_LOADED = false;
    function listRows(kind) { return (LIST_OPTIONS[kind] || []); }
    function listNames(kind, fallback) {
      var names = listRows(kind)
        .filter(function (row) { return row.active !== false; })
        .map(function (row) { return row.n; });
      return names.length ? names : (fallback || []).slice();
    }
    // The lists the rest of the page reads. They are filled from the server once,
    // at boot, and again after every edit, so a value added in the manager is in
    // the next dropdown without a reload.
    function applyListOptions() {
      MUSCLE_GROUPS = listNames('muscle', DEFAULT_MUSCLE_GROUPS);
      EXERCISE_CATEGORIES = listNames('exercise-category', DEFAULT_EXERCISE_CATEGORIES);
      LIBRARY_TAGS = listNames('library-tag', DEFAULT_LIBRARY_TAGS);
      DIET_TAGS = listNames('diet-tag', DEFAULT_DIET_TAGS);
      CALORIE_TAGS = listNames('calorie-tag', DEFAULT_CALORIE_TAGS);
      RECIPE_CATEGORIES = listNames('recipe-category', DEFAULT_RECIPE_CATEGORIES);
    }
    function loadListOptions(force) {
      if (LIST_OPTIONS_LOADED && !force) return Promise.resolve(LIST_OPTIONS);
      return API.get('/api/r/list-options?all=1').then(function (data) {
        var map = {};
        (data.rows || []).forEach(function (row) { (map[row.kind] = map[row.kind] || []).push(row); });
        LIST_OPTIONS = map;
        LIST_OPTIONS_LOADED = true;
        applyListOptions();
        return LIST_OPTIONS;
      }, function () {
        // A server that does not know this collection yet leaves the built-in
        // values in place instead of emptying every list on the page.
        LIST_OPTIONS = {};
        LIST_OPTIONS_LOADED = true;
        applyListOptions();
        return LIST_OPTIONS;
      });
    }
    var KB_ARTICLES = [];
    var DEFAULT_LIBRARY_TAGS = ['Chest', 'Back', 'Shoulder', 'Forearm', 'Glutes', 'Core', 'head'];
    var DEFAULT_DIET_TAGS = ['Low Carb', 'Low Fat', 'High Protein', 'Balanced'];
    // The two ways he asked to classify food: by calories, and by the kind of diet.
    var DEFAULT_CALORIE_TAGS = ['Low Calorie', 'Medium Calorie', 'High Calorie'];
    // A recipe category is what the recipe list groups by.
    var DEFAULT_RECIPE_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Others'];
    var LIBRARY_TAGS = DEFAULT_LIBRARY_TAGS.slice();
    var DIET_TAGS = DEFAULT_DIET_TAGS.slice();
    var CALORIE_TAGS = DEFAULT_CALORIE_TAGS.slice();
    var RECIPE_CATEGORIES = DEFAULT_RECIPE_CATEGORIES.slice();
    function ingredientTagPool() {
      var pool = CALORIE_TAGS.concat(DIET_TAGS);
      INGREDIENTS.forEach(function (ingredient) {
        (ingredient.tags || []).forEach(function (tag) { if (pool.indexOf(tag) < 0) pool.push(tag); });
      });
      return pool;
    }
    var COURSES = [];
    var CLIENT_DOCUMENTS = [];
    var DATABASE_INGREDIENTS = [];

    /* No sample data lives in this file. Every list below starts empty and is
       filled from the API; a failed load shows nothing rather than a client who
       does not exist. */
    var USERS = [], USERS_TOTAL = 0;

    /* Potential clients: people who have not joined yet, plus expired members
       who were moved back here under the 'Expired client' category so their
       data and member code stay attached to the person. */
    var POTENTIAL = [];

    var ISSUES = [];

    var HELP_VIDEOS = [];

    var RECIPES = [
      { n: 'Grilled Chicken Shawarma Bowl', cat: 'Chicken', kcal: 520, p: 46, c: 38, f: 18, min: 25, col: '#64748b' },
      { n: 'Egyptian Fatta (Light)', cat: 'Beef', kcal: 640, p: 38, c: 55, f: 28, min: 45, col: '#64748b' },
      { n: 'Baked Salmon with Herbs', cat: 'Seafood', kcal: 430, p: 40, c: 6, f: 26, min: 20, col: '#718096' },
      { n: 'Protein Pancakes', cat: 'Breakfast', kcal: 380, p: 28, c: 42, f: 10, min: 15, col: '#7a8794' },
      { n: 'Greek Yogurt Power Bowl', cat: 'Breakfast', kcal: 310, p: 24, c: 30, f: 9, min: 5, col: '#64748b' },
      { n: 'Beef Kofta with Tahini', cat: 'Beef', kcal: 560, p: 42, c: 12, f: 36, min: 30, col: '#64748b' },
      { n: 'Tuna Quinoa Salad', cat: 'Seafood', kcal: 410, p: 36, c: 34, f: 13, min: 15, col: '#64748b' },
      { n: 'Chicken Caesar Wrap', cat: 'Chicken', kcal: 450, p: 38, c: 30, f: 18, min: 12, col: '#64748b' },
      { n: 'Lentil Soup (Shorbet Ads)', cat: 'Vegetarian', kcal: 290, p: 16, c: 42, f: 6, min: 35, col: '#7a8794' },
      { n: 'Egg White Veggie Omelette', cat: 'Breakfast', kcal: 240, p: 26, c: 8, f: 11, min: 10, col: '#8a94a3' },
      { n: 'Shrimp Garlic Pasta', cat: 'Seafood', kcal: 510, p: 34, c: 58, f: 14, min: 22, col: '#64748b' },
      { n: 'Turkey Meatballs in Tomato Sauce', cat: 'Chicken', kcal: 470, p: 44, c: 22, f: 21, min: 35, col: '#718096' },
      { n: 'Foul Medames Protein Style', cat: 'Vegetarian', kcal: 350, p: 19, c: 40, f: 12, min: 15, col: '#7a8794' },
      { n: 'Grilled Sea Bass with Sayadiyah Rice', cat: 'Seafood', kcal: 590, p: 45, c: 52, f: 20, min: 40, col: '#475569' },
      { n: 'Chicken Tikka Masala (Light)', cat: 'Chicken', kcal: 480, p: 42, c: 24, f: 22, min: 35, col: '#64748b' },
      { n: 'Cottage Cheese & Zaatar Toast', cat: 'Snacks', kcal: 260, p: 20, c: 24, f: 8, min: 8, col: '#64748b' },
      { n: 'Chocolate Protein Smoothie', cat: 'Snacks', kcal: 290, p: 30, c: 26, f: 7, min: 5, col: '#475569' },
      { n: 'Stuffed Zucchini (Kousa Mahshi)', cat: 'Beef', kcal: 440, p: 30, c: 36, f: 18, min: 50, col: '#64748b' }
    ];

    var PROGRAMS = [
      { n: 'Push / Pull / Legs', level: 'Advanced', weeks: 12, dpw: 5, members: 0, desc: 'The main hypertrophy split, with progressive overload built into every week.', days: [
        { n: 'Day 1 — Push', ex: [['Barbell Bench Press', '4 × 8', '90 sec'], ['Incline Dumbbell Press', '3 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] },
        { n: 'Day 2 — Pull', ex: [['Deadlift', '4 × 6', '120 sec'], ['Lat Pulldown', '3 × 10', '60 sec'], ['Barbell Row', '3 × 10', '60 sec'], ['Face Pull', '3 × 15', '45 sec'], ['Barbell Curl', '3 × 12', '45 sec']] },
        { n: 'Day 3 — Legs', ex: [['Barbell Squat', '4 × 8', '120 sec'], ['Leg Press', '3 × 12', '90 sec'], ['Romanian Deadlift', '3 × 10', '60 sec'], ['Walking Lunges', '3 × 12', '60 sec'], ['Standing Calf Raise', '4 × 15', '45 sec']] },
        { n: 'Day 4 — Push B', ex: [['Incline Barbell Press', '4 × 8', '90 sec'], ['Machine Chest Fly', '3 × 12', '60 sec'], ['Arnold Press', '3 × 10', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Overhead Triceps Extension', '3 × 12', '45 sec']] },
        { n: 'Day 5 — Pull & Arms', ex: [['Pull-Ups', '4 × 8', '90 sec'], ['Seated Cable Row', '3 × 12', '60 sec'], ['Hammer Curl', '3 × 12', '45 sec'], ['Incline Dumbbell Curl', '3 × 10', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] }
      ]},
      { n: 'Upper / Lower Split', level: 'Intermediate', weeks: 8, dpw: 4, members: 0, desc: 'Upper and lower body alternating, the step up from full body for members training a year or less.', days: [
        { n: 'Day 1 — Upper A', ex: [['Barbell Bench Press', '4 × 8', '90 sec'], ['Barbell Row', '4 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Barbell Curl', '3 × 12', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] },
        { n: 'Day 2 — Lower A', ex: [['Barbell Squat', '4 × 8', '120 sec'], ['Leg Press', '3 × 12', '90 sec'], ['Romanian Deadlift', '3 × 10', '60 sec'], ['Standing Calf Raise', '4 × 15', '45 sec']] },
        { n: 'Day 3 — Upper B', ex: [['Incline Dumbbell Press', '3 × 10', '60 sec'], ['Lat Pulldown', '3 × 12', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Hammer Curl', '3 × 12', '45 sec']] },
        { n: 'Day 4 — Lower B', ex: [['Deadlift', '4 × 6', '120 sec'], ['Walking Lunges', '3 × 12', '60 sec'], ['Leg Curl', '3 × 12', '45 sec'], ['Seated Calf Raise', '4 × 15', '45 sec']] }
      ]},
      { n: 'Full Body Foundations', level: 'Beginner', weeks: 6, dpw: 3, members: 0, desc: 'Full-body sessions teaching the main movement patterns with light loads.', days: [
        { n: 'Day 1 — Full Body A', ex: [['Goblet Squat', '3 × 10', '60 sec'], ['Push-Ups', '3 × 12', '60 sec'], ['Lat Pulldown', '3 × 12', '60 sec'], ['Plank', '3 × 40 sec', '45 sec']] },
        { n: 'Day 2 — Full Body B', ex: [['Romanian Deadlift', '3 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Seated Cable Row', '3 × 12', '60 sec'], ['Dead Bug', '3 × 10', '45 sec']] },
        { n: 'Day 3 — Full Body C', ex: [['Leg Press', '3 × 12', '60 sec'], ['Incline Push-Ups', '3 × 12', '60 sec'], ['Barbell Row', '3 × 10', '60 sec'], ['Glute Bridge', '3 × 15', '45 sec']] }
      ]},
      { n: 'Home Workout — No Equipment', level: 'All levels', weeks: 8, dpw: 4, members: 0, desc: 'Bodyweight-only program for members training at home, with an easier and a harder option on each exercise.', days: [
        { n: 'Day 1 — Strength A', ex: [['Push-Ups', '4 × 15', '60 sec'], ['Bodyweight Squat', '4 × 20', '60 sec'], ['Pike Push-Ups', '3 × 10', '60 sec'], ['Plank', '3 × 45 sec', '45 sec']] },
        { n: 'Day 2 — Conditioning', ex: [['Burpees', '4 × 12', '60 sec'], ['Mountain Climbers', '4 × 40 sec', '45 sec'], ['Walking Lunges', '3 × 16', '60 sec'], ['Dead Bug', '3 × 12', '45 sec']] },
        { n: 'Day 3 — Strength B', ex: [['Incline Push-Ups', '4 × 15', '60 sec'], ['Glute Bridge', '4 × 18', '45 sec'], ['Superman Pull', '3 × 12', '45 sec'], ['Side Plank', '3 × 30 sec', '45 sec']] },
        { n: 'Day 4 — Mobility & Core', ex: [['Cat-Cow Stretch', '2 × 10', '30 sec'], ['90/90 Hip Rotation', '2 × 8', '30 sec'], ['Dead Bug', '3 × 12', '45 sec'], ['Plank', '3 × 45 sec', '45 sec']] }
      ]}
    ];

    var EXERCISES_LIB = [
      { n: 'Barbell Bench Press', muscle: 'Chest', equip: 'Barbell', level: 'Intermediate', modality: 'Barbell', movement: 'Push', exCat: 'Strength', custom: true, recent: '6d', col: '#0b5cff', steps: ['Lie on the bench with your feet flat and shoulder blades pulled back.', 'Grip the bar just outside shoulder width and unrack it over your chest.', 'Lower the bar to mid-chest with control, then press it up until your arms are straight.'] },
      { n: 'Incline Dumbbell Press', muscle: 'Chest', equip: 'Dumbbells', level: 'Intermediate', modality: 'Dumbbell', movement: 'Push', exCat: 'Strength', custom: true, recent: '1w', col: '#0b5cff', steps: ['Set the bench to a 30–45° incline and sit with a dumbbell on each thigh.', 'Press the dumbbells up over your upper chest.', 'Lower slowly until your elbows are just below shoulder level, then press again.'] },
      { n: 'Push-Ups', muscle: 'Chest', equip: 'Bodyweight', level: 'Beginner', src: 'YouTube', modality: 'Bodyweight', movement: 'Push', exCat: 'Bodyweight', custom: false, recent: '3d', col: '#0b5cff', steps: ['Start in a high plank, hands under your shoulders, body in one straight line.', 'Lower your chest to just above the floor, keeping elbows at about 45°.', 'Push the floor away until your arms are straight.'] },
      { n: 'Deadlift', muscle: 'Back', equip: 'Barbell', level: 'Advanced', modality: 'Barbell', movement: 'Pull', exCat: 'Strength', custom: true, recent: '2w', col: '#475569', steps: ['Stand with the bar over the middle of your feet, hip-width stance.', 'Hinge down, grip the bar, flatten your back and brace your core.', 'Drive through the floor and stand tall, keeping the bar close to your legs.'] },
      { n: 'Lat Pulldown', muscle: 'Back', equip: 'Cable machine', level: 'Beginner', modality: 'Cable', movement: 'Pull', exCat: 'Strength', custom: true, recent: '1d', col: '#475569', steps: ['Sit with your thighs locked under the pad and grip the bar wide.', 'Pull the bar down to your upper chest, driving your elbows down.', 'Return the bar slowly until your arms are fully extended.'] },
      { n: 'Barbell Row', muscle: 'Back', equip: 'Barbell', level: 'Intermediate', src: 'YouTube', modality: 'Barbell', movement: 'Pull', exCat: 'Strength', custom: false, recent: '2d', col: '#475569', steps: ['Hinge forward about 45° with a flat back and soft knees.', 'Row the bar into your lower stomach, squeezing your shoulder blades.', 'Lower the bar under control without rounding your back.'] },
      { n: 'Barbell Squat', muscle: 'Legs', equip: 'Barbell', level: 'Intermediate', modality: 'Barbell', movement: 'Squat', exCat: 'Strength', custom: true, recent: '6d', col: '#64748b', steps: ['Rest the bar on your upper back, feet shoulder width, and unrack.', 'Sit down between your heels until your thighs are at least parallel.', 'Drive through the whole foot to stand back up.'] },
      { n: 'Leg Press', muscle: 'Legs', equip: 'Machine', level: 'Beginner', modality: 'Machine', movement: 'Squat', exCat: 'Strength', custom: true, recent: '1w', col: '#64748b', steps: ['Sit with your feet hip width on the middle of the platform.', 'Lower the platform until your knees reach about 90°.', 'Press through your heels without locking your knees.'] },
      { n: 'Romanian Deadlift', muscle: 'Legs', equip: 'Barbell', level: 'Intermediate', src: 'YouTube', modality: 'Barbell', movement: 'Squat', exCat: 'Strength', custom: false, recent: '3d', col: '#64748b', steps: ['Hold the bar at hip height with a soft bend in your knees.', 'Push your hips back and slide the bar down your thighs.', 'Stop when you feel a strong hamstring stretch, then stand by driving your hips forward.'] },
      { n: 'Overhead Shoulder Press', muscle: 'Shoulders', equip: 'Barbell', level: 'Intermediate', modality: 'Barbell', movement: 'Push', exCat: 'Strength', custom: true, recent: '2w', col: '#94a3b8', steps: ['Hold the bar at shoulder height, grip just outside your shoulders.', 'Brace your core and press the bar straight overhead.', 'Lower it back to shoulder height under control.'] },
      { n: 'Cable Lateral Raise', muscle: 'Shoulders', equip: 'Cable machine', level: 'Beginner', modality: 'Cable', movement: 'Push', exCat: 'Strength', custom: true, recent: '1d', col: '#94a3b8', steps: ['Stand side-on to a low cable and hold the handle across your body.', 'Raise your arm out to the side until it reaches shoulder height.', 'Lower slowly, keeping a slight bend in your elbow.'] },
      { n: 'Barbell Curl', muscle: 'Arms', equip: 'Barbell', level: 'Beginner', src: 'YouTube', modality: 'Barbell', movement: 'Isolation', exCat: 'Strength', custom: false, recent: '2d', col: '#718096', steps: ['Stand tall holding the bar with an underhand grip, elbows by your sides.', 'Curl the bar up without swinging your body.', 'Lower it slowly until your arms are straight.'] },
      { n: 'Triceps Pushdown', muscle: 'Arms', equip: 'Cable machine', level: 'Beginner', modality: 'Cable', movement: 'Isolation', exCat: 'Strength', custom: true, recent: '6d', col: '#718096', steps: ['Stand at a high cable with your elbows pinned to your sides.', 'Push the bar or rope down until your arms are fully straight.', 'Let it rise back up slowly without your elbows moving.'] },
      { n: 'Hammer Curl', muscle: 'Arms', equip: 'Dumbbells', level: 'Beginner', src: 'YouTube', modality: 'Dumbbell', movement: 'Isolation', exCat: 'Strength', custom: false, recent: '1w', col: '#718096', steps: ['Hold a dumbbell in each hand with your palms facing your body.', 'Curl both dumbbells up keeping the neutral grip.', 'Lower under control to full extension.'] },
      { n: 'Plank', muscle: 'Core', equip: 'Bodyweight', level: 'Beginner', modality: 'Bodyweight', movement: 'Core', exCat: 'Bodyweight', custom: true, recent: '3d', col: '#64748b', steps: ['Rest on your forearms and toes with your body in one straight line.', 'Brace your abs and glutes and keep breathing steadily.', 'Hold the position without letting your hips drop.'] },
      { n: 'Dead Bug', muscle: 'Core', equip: 'Bodyweight', level: 'Beginner', src: 'YouTube', modality: 'Bodyweight', movement: 'Core', exCat: 'Bodyweight', custom: false, recent: '2w', col: '#64748b', steps: ['Lie on your back with arms up and knees bent at 90°.', 'Slowly extend the opposite arm and leg while pressing your lower back into the floor.', 'Return to the start and repeat on the other side.'] },
      { n: 'Burpees', muscle: 'Cardio', equip: 'Bodyweight', level: 'Intermediate', src: 'YouTube', modality: 'Bodyweight', movement: 'Conditioning', exCat: 'Bodyweight', custom: false, recent: '1d', col: '#64748b', steps: ['From standing, drop into a squat and place your hands on the floor.', 'Jump your feet back into a plank, then jump them forward again.', 'Stand up and finish with a small jump.'] },
      { n: 'Treadmill Intervals', muscle: 'Cardio', equip: 'Treadmill', level: 'All levels', modality: 'Machine', movement: 'Conditioning', exCat: 'Distance (Long)', custom: true, recent: '2d', col: '#64748b', steps: ['Warm up with 5 minutes of easy walking.', 'Run hard for 1 minute, then walk for 2 minutes — repeat for the set rounds.', 'Cool down with 5 minutes of easy walking.'] }
    ];

    var MEALPLANS = [
      { n: 'Balanced — 2,200 kcal', kcal: 2200, p: 165, c: 220, f: 73, members: 0, desc: 'The default plan for most members: balanced macros, built from the recipes database.', meals: [['Breakfast', 'Protein Pancakes + Greek yogurt', 690, 52, 68, 22], ['Lunch', 'Grilled Chicken Shawarma Bowl', 520, 46, 38, 18], ['Snack', 'Chocolate Protein Smoothie', 290, 30, 26, 7], ['Dinner', 'Baked Salmon with Herbs + rice', 700, 37, 88, 26]] },
      { n: 'Fat Loss — 1,800 kcal', kcal: 1800, p: 170, c: 150, f: 58, members: 0, desc: 'High-protein deficit plan that keeps members full: lean protein at every meal and vegetables with lunch and dinner.', meals: [['Breakfast', 'Egg White Veggie Omelette', 240, 26, 8, 11], ['Lunch', 'Tuna Quinoa Salad', 410, 36, 34, 13], ['Snack', 'Greek Yogurt Power Bowl', 310, 24, 30, 9], ['Dinner', 'Grilled Chicken Breast + vegetables', 840, 84, 78, 25]] },
      { n: 'Muscle Gain — 2,800 kcal', kcal: 2800, p: 190, c: 330, f: 80, members: 0, desc: 'Surplus plan for hard gainers: calorie-dense meals and a pre-workout snack on top of the four main meals.', meals: [['Breakfast', 'Egyptian Fatta (Light)', 640, 38, 55, 28], ['Lunch', 'Beef Kofta with Tahini + rice', 760, 48, 62, 32], ['Snack', 'Chocolate Protein Smoothie + banana', 420, 32, 52, 8], ['Dinner', 'Shrimp Garlic Pasta', 980, 62, 161, 12]] },
      { n: 'Low Carb — 1,900 kcal', kcal: 1900, p: 175, c: 90, f: 92, members: 0, desc: 'Lower-carb plan keeping protein high: carbs are placed around training, the rest of the day runs on protein, vegetables and healthy fats.', meals: [['Breakfast', 'Foul Medames Protein Style', 350, 19, 40, 12], ['Lunch', 'Chicken Caesar Wrap', 450, 38, 30, 18], ['Snack', 'Cottage Cheese & Zaatar Toast', 260, 20, 24, 8], ['Dinner', 'Grilled Sea Bass with vegetables', 840, 98, 0, 54]] }
    ];

    var MEMBER_PAGES = [
      // id stays the page the app opens; t and d are dictionary keys, not words.
      // A word stored here is frozen in whatever language was loaded at boot, so
      // the English screen came out with Arabic tiles.
      { id: 'home', t: 'memberHome.title', d: 'memberPages.home' },
      { id: 'issues', t: 'memberIssues.report', d: 'memberPages.issues' },
      { id: 'features', t: 'label.features', d: 'memberPages.features' },
      { id: 'workout', t: 'memberWorkout.dashboard', d: 'memberPages.workout' },
      { id: 'diet', t: 'memberNav.dietDashboard', d: 'memberPages.diet' },
      { id: 'add-diet', t: 'memberNav.addDietEntry', d: 'memberPages.addDiet' },
      { id: 'sleep', t: 'memberNav.sleepAnalysis', d: 'memberPages.sleep' },
      { id: 'weight', t: 'memberNav.weightTracker', d: 'memberPages.weight' },
      { id: 'water', t: 'memberNav.waterTracker', d: 'memberPages.water' },
      { id: 'activity', t: 'memberNav.activitySteps', d: 'memberPages.activity' },
      { id: 'insights', t: 'memberInsights.title', d: 'memberPages.insights' },
      { id: 'scanner', t: 'memberNav.nutritionScanner', d: 'memberPages.scanner' },
      { id: 'physique', t: 'memberNav.physiqueAnalyzer', d: 'memberPages.physique' },
      { id: 'alternatives', t: 'memberNav.foodAlternatives', d: 'memberPages.alternatives' },
      { id: 'strength', t: 'memberStrength.title', d: 'memberPages.strength' },
      { id: 'endurance', t: 'memberNav.enduranceTest', d: 'memberPages.endurance' },
      { id: 'mobility', t: 'memberNav.mobilityTest', d: 'memberPages.mobility' },
      { id: 'water-calc', t: 'memberNav.waterCalculator', d: 'memberPages.waterCalc' },
      { id: 'bmr', t: 'memberNav.bmrCalculator', d: 'memberPages.bmr' },
      { id: 'mifflin', t: 'memberNav.mifflinCalc', d: 'memberPages.mifflin' }
    ];


    // The address the coach is actually on. The old value was a made-up
    // invite-style domain that resolves to nothing, and the copy button handed
    // it to clients as if it were the app.
    // One address for every link the app hands out. A deployment also answers on
    // its own <hash>.pages.dev name, and that name is a different origin to the
    // browser, so a link built from location.origin signs the visitor out again.
    // The host redirect sends those names here; links are built here directly.
    var APP_URL = 'https://zf-coaching.pages.dev';
    var COACH = { name: 'ZF Coaching', email: ADMIN_EMAIL, invite: APP_URL.replace(/^https?:\/\//, '') };

    var WORKOUTS = [
      { n: 'Push Day A', tags: ['Chest', 'Shoulders', 'Triceps'], ex: 6, recent: '1d' },
      { n: 'Pull Day A', tags: ['Back', 'Biceps'], ex: 6, recent: '2d' },
      { n: 'Legs, Strength', tags: ['Quads', 'Glutes', 'Calves'], ex: 7, recent: '3d' },
      { n: 'Upper Body Pump', tags: ['Arms', 'Chest'], ex: 8, recent: '6d' },
      { n: 'Full Body Beginner', tags: ['Full Body'], ex: 5, recent: '1w' },
      { n: 'Home Conditioning', tags: ['Cardio', 'Core'], ex: 6, recent: '2w' }
    ];
    var SECTIONS = [
      { n: 'Warm-up, Upper Body', format: 'Regular', sub: 'Band pull-aparts, arm circles, light press', recent: '2d' },
      { n: 'Warm-up, Lower Body', format: 'Regular', sub: 'Bodyweight squats, leg swings, glute bridges', recent: '4d' },
      { n: 'Finisher, Core Circuit', format: 'Regular', sub: 'Plank, dead bug, side plank', recent: '1w' },
      { n: 'Mobility, Hips & Ankles', format: 'Regular', sub: '90/90 rotations, ankle rocks, deep squat hold', recent: '2w' }
    ];
    var TASKS_LIB = [
      { n: 'Weekly check-in form', type: 'Form', tags: ['Check-in'], recent: '1d' },
      { n: 'Drink 3L of water daily', type: 'Habit', tags: ['Hydration'], recent: '2d' },
      { n: 'Progress photos, front/side/back', type: 'Photo', tags: ['Progress'], recent: '3d' },
      { n: '10,000 steps a day', type: 'Habit', tags: ['Activity'], recent: '5d' },
      { n: 'Sleep 7+ hours', type: 'Habit', tags: ['Recovery'], recent: '1w' },
      { n: 'Initial assessment form', type: 'Form', tags: ['Onboarding'], recent: '2w' }
    ];
    var INGREDIENTS = [
      { n: 'Chicken breast, raw', kcal: 120, p: 23, c: 0, f: 2.6 },
      { n: 'White rice, cooked', kcal: 130, p: 2.7, c: 28, f: 0.3 },
      { n: 'Egg, whole', kcal: 143, p: 13, c: 1.1, f: 9.5 },
      { n: 'Greek yogurt 2%', kcal: 73, p: 10, c: 3.6, f: 2 },
      { n: 'Oats', kcal: 389, p: 17, c: 66, f: 7 },
      { n: 'Olive oil', kcal: 884, p: 0, c: 0, f: 100 },
      { n: 'Tuna in water, drained', kcal: 116, p: 26, c: 0, f: 1 },
      { n: 'Sweet potato', kcal: 86, p: 1.6, c: 20, f: 0.1 }
    ];
    var RECIPE_BOOKS = [
      { n: 'High-Protein Egyptian Classics', recipes: 24, desc: 'Fatta, foul, kofta and more, rebuilt high-protein.' },
      { n: 'Fat Loss Favorites', recipes: 31, desc: 'Low-calorie meals that keep clients full.' },
      { n: 'Quick Breakfasts', recipes: 18, desc: 'Under 15 minutes, protein first.' },
      { n: 'Muscle Gain Meals', recipes: 27, desc: 'Calorie-dense meals for hard gainers.' }
    ];
    var METRIC_GROUPS = [
      { n: 'Body Measurements', metrics: ['Weight', 'Chest', 'Shoulders', 'Waist', 'Hip', 'Thigh Left', 'Thigh Right', 'Arm Left', 'Arm Right'] },
      { n: 'Body Composition', metrics: ['Body Fat %', 'Muscle Mass', 'Visceral Fat', 'BMI'] },
      { n: 'Strength', metrics: ['Bench Press 1RM', 'Squat 1RM', 'Deadlift 1RM'] }
    ];
    var CLIENT_METRICS = [
      { n: 'Weight', v: '82.4 kg', upd: '2d ago' }, { n: 'Chest', v: '104 cm', upd: '1w ago' },
      { n: 'Shoulders', v: '118 cm', upd: '1w ago' }, { n: 'Waist', v: '86 cm', upd: '2d ago' },
      { n: 'Hip', v: '98 cm', upd: '1w ago' }, { n: 'Thigh Left', v: '58 cm', upd: '2w ago' },
      { n: 'Thigh Right', v: '58 cm', upd: '2w ago' }, { n: 'Body Fat %', v: '16.2%', upd: '2d ago' }
    ];
    var SESSION_TYPES = [];
    var BOOKING_ACTIVITIES = [];
    var AVAILABILITY = [];
    var ONBOARDING_CARDS = [];
    var FORUMS = [];
    var PACKAGES = [
      { n: 'Premium · Monthly', price: '', dur: '1 month', clients: 0 },
      { n: 'Premium · 3 Months', price: '', dur: '3 months', clients: 0 },
      { n: 'Premium · 6 Months', price: '', dur: '6 months', clients: 0 },
      { n: 'Basic · Monthly', price: '', dur: '1 month', clients: 0 },
      { n: 'Basic · 3 Months', price: '', dur: '3 months', clients: 0 }
    ];
    // The coaches come from the server. The list used to be seeded with three
    // invented names, which is what a picker offered before the real ones arrived
    // and what stayed on screen when the request failed.
    var COACH_BIOS = [];
    var BOOKING_SCHEDULES = [
      { n: 'Working hours', timezone: 'Africa/Cairo (UTC+2)', days: null }
    ];
    var BLOCKED_TIMES = [];
    var PAYMENT_SETUP = { businessName: '', method: 'Bank account', account: '' };
    // The payment details live in settings like everything else the owner edits,
    // so what the page shows is what is stored, not a value typed once and lost.
    function readPaymentSetup() {
      var settings = (typeof SETTINGS !== 'undefined' && SETTINGS) || {};
      PAYMENT_SETUP.businessName = settings.payment_business || '';
      PAYMENT_SETUP.method = settings.payment_method || 'Bank account';
      PAYMENT_SETUP.account = settings.payment_account || '';
    }
    var NOTIFICATIONS = [];
    var PRODUCT_UPDATES = [];
    var QUICK_START = [
      { id: 'qs-clients', t: 'Add your clients', d: 'Add clients one by one or import them in bulk from a CSV file.', page: 'users' },
      { id: 'qs-workout', t: 'Create a workout', d: 'Build your first workout from the Exercise Library.', page: 'workouts' },
      { id: 'qs-program', t: 'Assign a program', d: 'Pick a program and assign it to a client from Clients.', page: 'programs' },
      { id: 'qs-meal', t: 'Set up meal plan templates', d: 'Build templates from the recipes database and assign them.', page: 'mealplans' },
      { id: 'qs-booking', t: 'Set your availability', d: 'Choose the hours clients can book sessions with you.', page: 'availability' },
      { id: 'qs-community', t: 'Start your community', d: 'Post in the forum and invite your clients in.', page: 'forums' }
    ];

    var app = document.getElementById('app');
    function toast(msg) {
      var r = document.getElementById('toast-root');
      r.innerHTML = '<div class="toast">' + esc(msg) + '</div>';
      setTimeout(function () { r.innerHTML = ''; }, 3200);
    }
    var memberCodeSeq = 1012;
    var BURNED_MEMBER_CODES = [];
    function persistMemberCodeState() {
      try {
        localStorage.setItem('zf-member-code-seq', String(memberCodeSeq));
        localStorage.setItem('zf-burned-member-codes', JSON.stringify(BURNED_MEMBER_CODES));
      } catch (storageError) { /* storage unavailable: the in-memory sequence still advances */ }
    }
    function burnMemberCode(code) {
      if (!code) return;
      if (BURNED_MEMBER_CODES.indexOf(code) < 0) BURNED_MEMBER_CODES.push(code);
      memberCodeSeq = Math.max(memberCodeSeq, memberCodeNumber(code));
      persistMemberCodeState();
    }
    function nextMemberCode() {
      var reservedCodes = {};
      USERS.concat(POTENTIAL).forEach(function (person) { if (person.code) reservedCodes[person.code] = true; });
      BURNED_MEMBER_CODES.forEach(function (code) { reservedCodes[code] = true; });
      do { memberCodeSeq += 1; } while (reservedCodes['ZF-' + memberCodeSeq]);
      persistMemberCodeState();
      return 'ZF-' + memberCodeSeq;
    }
    function shiftDateStr(dateStr, days) {
      var d = new Date(dateStr + 'T00:00:00');
      d.setDate(d.getDate() + days);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function dateDaysAgo(days) { return shiftDateStr(todayStr(), -days); }
    function joinedDaysOf(member) { return member.joinedDate ? daysSince(member.joinedDate) : (member.joinedDaysAgo || 0); }
    // No sign-in on record is not "active today": a client who never logged in
    // used to read as Connected because a missing date counted as zero days.
    // How long since the last sign-in, or null when there is none on record.
    function lastActiveDaysOf(member) {
      if (member.lastLoginDate) return daysSince(member.lastLoginDate);
      return member.lastActiveDays == null ? null : member.lastActiveDays;
    }
    // A member with no login on record is not connected: the server counts him
    // as offline. Requiring a known day keeps the badge, the filter and the
    // sidebar count saying the same thing.
    function isConnectedMember(member) {
      var days = lastActiveDaysOf(member);
      return days != null && days <= 7;
    }
    function activityLabel(member) {
      var days = lastActiveDaysOf(member);
      if (days == null) return tr('clients.neverSignedIn');
      if (days <= 0) return tr('clients.today');
      if (days === 1) return tr('clients.yesterday');
      return tr('clients.daysAgo', { count: countLabel(days, 'day') });
    }
    // Days left, or null when nothing on the record says when the plan ends.
    // The old fallback of 9999 wrote a made-up end date 27 years out into the
    // record, so a client with no subscription read as paid up until 2053.
    function subscriptionDaysLeft(member) {
      if (member.subEnd) return -daysSince(member.subEnd);
      var match = /(\d+)/.exec(member.left || '');
      return match ? parseInt(match[1], 10) : null;
    }
    function packageMonths(subscription) {
      if (/6 Months/.test(subscription || '')) return 6;
      if (/3 Months/.test(subscription || '')) return 3;
      return 1;
    }
    function renewSubscription(member) {
      var base = member.subEnd && subscriptionDaysLeft(member) > 0 ? member.subEnd : todayStr();
      var end = new Date(base + 'T00:00:00');
      end.setMonth(end.getMonth() + packageMonths(member.sub));
      member.subEnd = end.getFullYear() + '-' + String(end.getMonth() + 1).padStart(2, '0') + '-' + String(end.getDate()).padStart(2, '0');
    }
    function currentMember() {
      if (MEMBER) return MEMBER;
      var byEmail = USERS.filter(function (u) { return S.memberEmail && u.e && u.e.toLowerCase() === S.memberEmail; })[0];
      // No member at all is a real state: the app can be opened before the client
      // list has loaded. An empty shell keeps the screens from throwing on
      // undefined while they wait for a real record.
      // A row from the client list (the owner opening the app as a preview) has no
      // settings or trackers of its own yet; the screens read both.
      var row = byEmail || USERS.filter(function (u) { return !u.archived; })[0] || USERS[0];
      // A copy, not the row itself: a filled-in row would read as an edit and be
      // saved over the client's real settings.
      if (row) {
        if (row.clientSettings && row.tracking && row.forms) return row;
        return Object.assign({}, row, {
          clientSettings: row.clientSettings || {}, tracking: row.tracking || {}, forms: row.forms || { checkins: [] }
        });
      }
      return {
        n: '', e: '', tracking: {}, forms: {}, documents: [], goals: [], groups: [],
        mealPlan: {}, macroTargets: { kcal: 0, p: 0, c: 0, f: 0 }, workoutCalendar: [],
        clientSettings: { weightUnit: 'kg', heightUnit: 'cm', workoutTracking: true, foodJournal: true, community: true, selfBooking: false, courses: true, documents: false, medicalDocs: false, extraPrivate: true, mealPlan: true },
        workoutHistory: [], messages: [], mealOptions: {}, progressPhotos: [], lw: null, ld: null
      };
    }
  // One shape for a task, wherever it came from. The server answers in
  // camelCase (name, dueDate, status); the page draws in its own short keys,
  // so every path that loads tasks goes through here. Skipping it left the
  // client's task list with empty names and no dates.
  function normaliseAssignedTask(task, owner) {
    return {
      id: task.id,
      n: task.n || task.name || 'Task',
      detail: task.detail || task.note || '',
      date: task.date || task.dueDate || todayStr(),
      status: task.status || (task.done ? 'Done' : 'Pending'),
      reminder: !!task.reminder,
      // what really happened to the reminder, kept through every redraw
      reminderSentAt: task.reminderSentAt || task.reminder_sent_at || null,
      reminderChannel: task.reminderChannel || task.reminder_channel || null,
      color: task.color || '#0b5cff',
      coach: task.coach || (owner && owner.coach) || ''
    };
  }

  // Every key the member screens read has to exist, not just the object that
  // holds them: a server answer with tracking present but half filled used to
  // reach the screens and take them down (favoriteRecipes, mobilityResults,
  // physique.bodyFat). The whole shape is filled here, once.
  // Today's water, by the reader's own calendar day (todayStr is local time).
  function todayWaterMl(member) {
    var log = (member && member.tracking && member.tracking.waterLog) || [];
    var today = todayStr();
    var row = log.filter(function (entry) { return entry && entry.date === today; })[0];
    return row ? (Number(row.ml) || 0) : 0;
  }
  function ensureTracking(member) {
    // A member page can be opened before a member is loaded at all; an empty
    // shell keeps the screen on its feet instead of throwing on undefined.
    if (!member) return member;
    member.tracking = member.tracking || {};
    var t = member.tracking;
    t.weightLog = t.weightLog || [];
    t.waterLog = t.waterLog || [];
    t.sleepLog = t.sleepLog || [];
    t.activityLog = t.activityLog || [];
    t.measurements = t.measurements || [];
    t.testResults = t.testResults || [];
    t.foodAlternatives = t.foodAlternatives || [];
    t.customWorkouts = t.customWorkouts || [];
    t.workoutSession = t.workoutSession || [];
    t.messages = t.messages || [];
    t.favoriteRecipes = t.favoriteRecipes || [];
    t.courseProgress = t.courseProgress || {};
    t.programProgress = t.programProgress || {};
    t.mobilityResults = t.mobilityResults || {};
    var physique = t.physique || {};
    physique.bodyFat = physique.bodyFat == null ? '' : physique.bodyFat;
    physique.muscleTrend = physique.muscleTrend == null ? '' : physique.muscleTrend;
    physique.posture = physique.posture == null ? '' : physique.posture;
    physique.photos = physique.photos || [];
    t.physique = physique;
    // The water total is today's, read from today's row of the log. It used to
    // be a running number that never went back to zero, so a new day started
    // from yesterday's litres and the log's new row carried both days.
    t.waterMl = todayWaterMl(member);
    if (t.mealPlanRequest === undefined) t.mealPlanRequest = '';
    if (t.weightGoalKg === undefined) t.weightGoalKg = null;
    return member;
  }
    function normalizeMember(member) {
      if (!member) return member;
      ensureTracking(member);
      if (!member.joinedDate) member.joinedDate = dateDaysAgo(member.joinedDaysAgo || 0);
      // No login date is left empty on purpose. Filling it in with "today"
      // made every brand-new client read as Connected and "logged in today".
      if (!member.subEnd) {
        var knownLeft = subscriptionDaysLeft(member);
        if (knownLeft != null) member.subEnd = shiftDateStr(todayStr(), knownLeft);
      }
      member.forms = member.forms || { welcome: 'Not sent', initial: 'Pending', checkin: null };
      // A record that arrives without its check-ins (a list row) has none to show
      // yet. This used to invent one with sample English answers for the date of
      // the last check-in; the invented row had no id, so the next save sent it
      // to the server as the client's own answers, and on a day that already had
      // a check-in the save failed and stopped every save queued behind it.
      if (!member.forms.checkins) member.forms.checkins = [];
      if (member.forms.checkins.length) {
        member.forms.checkin = member.forms.checkins.map(function (entry) { return entry.date; }).sort().pop();
      }
      if (!member.forms.initialAnswers) member.forms.initialAnswers = null;
      if (!member.documents) member.documents = CLIENT_DOCUMENTS.filter(function (doc) { return doc.code === member.code; });
      member.documents.forEach(function (clientDocument) {
        clientDocument.title = clientDocument.title || clientDocument.n || 'Untitled document';
        clientDocument.n = clientDocument.title;
        clientDocument.fileName = clientDocument.fileName || '';
        clientDocument.note = clientDocument.note || '';
      });
      if (!member.clientSettings) member.clientSettings = { weightUnit: 'kg', heightUnit: 'cm', timezone: 'Africa/Cairo (UTC+2)', workoutTracking: true, foodJournal: true, community: true, selfBooking: false, courses: true, documents: false, medicalDocs: false, extraPrivate: true };
      if (member.note === undefined) member.note = '';
      // No goals is a real state: this used to invent one from the client's group
      // and then save it as if he had set it himself.
      if (!member.goals) member.goals = [];
      member.goals = member.goals.map(function (goal) {
        return {
          id: goal.id,
          n: goal.n || goal.text || goal.name || 'Goal',
          date: goal.date || goal.targetDate || '',
          status: goal.status || (goal.done ? 'Achieved' : 'In progress'),
          note: goal.note || ''
        };
      });
      if (!member.countdowns) member.countdowns = [{ n: 'Subscription ends', date: member.subEnd || todayStr(), remind: '3 days before', emoji: '🎯', allDay: true }];
      member.countdowns = member.countdowns.map(function (countdown) {
        return {
          id: countdown.id,
          n: countdown.n || countdown.name || 'Countdown',
          date: countdown.date || todayStr(),
          remind: countdown.remind || countdown.reminder || '1 day before',
          emoji: countdown.emoji || '🎯',
          allDay: countdown.allDay !== false
        };
      });
      if (!member.metrics) member.metrics = CLIENT_METRICS.map(function (metric) {
        return { n: metric.n, v: metric.v, upd: metric.upd, date: todayStr() };
      });
      member.metrics.forEach(function (metric) {
        metric.date = metric.date || todayStr();
        metric.upd = metric.upd || fmtDate(metric.date);
      });
      if (!member.assignedTasks) member.assignedTasks = [
        { n: 'Weekly check-in form', detail: '', date: shiftDateStr(todayStr(), 1), status: 'Pending', reminder: true, color: '#0b5cff', coach: member.coach || '' },
        { n: '10,000 steps', detail: '', date: todayStr(), status: 'Pending', reminder: false, color: '#64748b', coach: member.coach || '' },
        { n: 'Progress photos', detail: '', date: shiftDateStr(todayStr(), 3), status: 'Pending', reminder: true, color: '#94a3b8', coach: member.coach || '' },
        { n: 'Drink 3L of water', detail: '', date: todayStr(), status: 'Pending', reminder: false, color: '#334155', coach: member.coach || '' }
      ];
      member.assignedTasks = member.assignedTasks.map(function (task) { return normaliseAssignedTask(task, member); });
      if (!member.foodJournal) member.foodJournal = S.meals.map(function (meal) {
        return { n: meal.name, meal: 'Logged meal', kcal: meal.kcal, p: meal.p, c: meal.c, f: meal.f, date: todayStr(), note: '' };
      });
      member.foodJournal = member.foodJournal.map(function (entry) {
        return {
          id: entry.id,
          n: entry.n || entry.name || 'Food entry',
          meal: entry.meal || 'Logged meal',
          kcal: Number(entry.kcal) || 0,
          p: Number(entry.p) || 0,
          c: Number(entry.c) || 0,
          f: Number(entry.f) || 0,
          date: entry.date || todayStr(),
          note: entry.note || ''
        };
      });
      if (!member.progressPhotos) member.progressPhotos = [];
      member.progressPhotos = member.progressPhotos.map(function (photo) {
        return {
          id: photo.id,
          n: photo.n || photo.name || 'Progress photo',
          date: photo.date || todayStr(),
          view: photo.view || 'Front',
          image: photo.image || '',
          note: photo.note || ''
        };
      });
      if (!member.workoutCalendar || !Array.isArray(member.workoutCalendar)) member.workoutCalendar = [];
      member.workoutCalendar = member.workoutCalendar.map(function (day) {
        return {
          id: day.id,
          n: day.n || day.name || 'Workout',
          plan: day.plan || '',
          date: day.date || todayStr(),
          status: day.status || 'Planned',
          exercises: day.exercises || '',
          note: day.note || ''
        };
      });
      if (!member.workoutHistory) member.workoutHistory = [];
      if (!member.macroTargets) member.macroTargets = { kcal: 2200, p: 165, c: 220, f: 73 };
      if (!member.mealOptions) member.mealOptions = {
        Breakfast: [{ n: 'Protein Pancakes + Greek yogurt', kcal: 690, p: 52, c: 68, f: 22, note: '' }],
        Lunch: [{ n: 'Grilled Chicken Shawarma Bowl', kcal: 520, p: 46, c: 38, f: 18, note: '' }],
        Dinner: [{ n: 'Baked Salmon with Herbs + rice', kcal: 700, p: 37, c: 88, f: 26, note: '' }],
        Snack: [{ n: 'Chocolate Protein Smoothie', kcal: 290, p: 30, c: 26, f: 7, note: '' }]
      };
      ['Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach(function (slot) {
        member.mealOptions[slot] = (member.mealOptions[slot] || []).map(function (option) {
          return {
            id: option.id,
            n: option.n || option.name || 'Meal option',
            kcal: Number(option.kcal) || 0,
            p: Number(option.p) || 0,
            c: Number(option.c) || 0,
            f: Number(option.f) || 0,
            note: option.note || ''
          };
        });
      });
      if (!member.copiedMealWeek) member.copiedMealWeek = null;
      if (!member.tracking) member.tracking = {
        weightGoalKg: 80,
        weightLog: [
          { date: dateDaysAgo(56), kg: 90 },
          { date: dateDaysAgo(28), kg: 88.1 },
          { date: todayStr(), kg: 86.4 }
        ],
        waterGoalMl: 2800,
        waterMl: 1250,
        waterLog: [{ date: todayStr(), ml: 1250 }],
        sleepGoalHours: 8,
        sleepLog: [{ date: dateDaysAgo(1), hours: 7.2, score: 82, deepMinutes: 84, remMinutes: 98, lightMinutes: 250, awakeMinutes: 18 }],
        activityGoalSteps: 10000,
        activityLog: [
          { date: dateDaysAgo(6), steps: 9200, distanceKm: 6.5, activeMinutes: 72 },
          { date: dateDaysAgo(5), steps: 8100, distanceKm: 5.8, activeMinutes: 61 },
          { date: dateDaysAgo(4), steps: 10450, distanceKm: 7.4, activeMinutes: 84 },
          { date: dateDaysAgo(3), steps: 6980, distanceKm: 4.9, activeMinutes: 48 },
          { date: dateDaysAgo(2), steps: 11230, distanceKm: 8, activeMinutes: 91 },
          { date: dateDaysAgo(1), steps: 8740, distanceKm: 6.2, activeMinutes: 67 },
          { date: todayStr(), steps: 7842, distanceKm: 5.6, activeMinutes: 64 }
        ],
        measurements: [
          { name: 'Weight', start: '90.0 kg', current: '86.4 kg' },
          { name: 'Waist', start: '99 cm', current: '94 cm' },
          { name: 'Hips', start: '104 cm', current: '101 cm' },
          { name: 'Chest', start: '106 cm', current: '108 cm' },
          { name: 'Arm', start: '38 cm', current: '39.5 cm' },
          { name: 'Thigh', start: '62 cm', current: '60 cm' }
        ],
        testResults: [],
        mobilityResults: {},
        physique: { bodyFat: '', muscleTrend: '', posture: '', photos: [] },
        foodAlternatives: [
          { from: 'White rice (200g)', to: 'Quinoa (200g)', benefit: '−40 kcal · +6g protein' },
          { from: 'Fizzy drink (330ml)', to: 'Sparkling water + lemon', benefit: '−140 kcal · no sugar' },
          { from: 'Fried chicken', to: 'Grilled chicken breast', benefit: '−180 kcal · −14g fat' },
          { from: 'White bread toast', to: 'Whole wheat toast', benefit: '+3g fiber' },
          { from: 'Full-fat cheese', to: 'Cottage cheese', benefit: '−90 kcal · +8g protein' },
          { from: 'Chocolate bar', to: 'Protein smoothie', benefit: '−60 kcal · +25g protein' }
        ],
        favoriteRecipes: [],
        courseProgress: {},
        programProgress: {},
        customWorkouts: [],
        workoutSession: [
          { name: 'Barbell Bench Press', sets: 4, reps: 8, load: '60 kg', done: true },
          { name: 'Incline Dumbbell Press', sets: 3, reps: 10, load: '24 kg', done: true },
          { name: 'Overhead Shoulder Press', sets: 3, reps: 10, load: '20 kg', done: false },
          { name: 'Cable Lateral Raise', sets: 3, reps: 14, load: '7.5 kg', done: false },
          { name: 'Triceps Pushdown', sets: 3, reps: 12, load: '27.5 kg', done: false },
          { name: 'Incline Push-ups', sets: 2, reps: 15, load: 'bodyweight', done: false }
        ],
        messages: [],
        mealPlanRequest: ''
      };
      if (!member.tracking.waterLog) member.tracking.waterLog = [{ date: todayStr(), ml: member.tracking.waterMl || 0 }];
      if (!member.tracking.sleepGoalHours) member.tracking.sleepGoalHours = 8;
      if (!member.tracking.activityGoalSteps) member.tracking.activityGoalSteps = 10000;
      if (!member.tracking.programProgress) member.tracking.programProgress = {};
      if (member.clientSettings.workoutRestSeconds === undefined) member.clientSettings.workoutRestSeconds = 90;
      if (member.clientSettings.workoutReminders === undefined) member.clientSettings.workoutReminders = true;
      if (member.clientSettings.autoRestTimer === undefined) member.clientSettings.autoRestTimer = true;
      if (member.clientSettings.workoutNote === undefined) member.clientSettings.workoutNote = '';
      if (member.clientSettings.customExerciseNames === undefined) member.clientSettings.customExerciseNames = '';
      if (member.clientSettings.allowExerciseSwaps === undefined) member.clientSettings.allowExerciseSwaps = true;
      if (member.clientSettings.showAlternates === undefined) member.clientSettings.showAlternates = true;
      if (member.clientSettings.teamCanView === undefined) member.clientSettings.teamCanView = true;
      if (member.clientSettings.teamCanEdit === undefined) member.clientSettings.teamCanEdit = false;
      if (member.clientSettings.assignedCoach === undefined) member.clientSettings.assignedCoach = member.coach || '';
      if (member.clientSettings.highlightTitle === undefined) member.clientSettings.highlightTitle = '';
      if (member.clientSettings.highlightNote === undefined) member.clientSettings.highlightNote = '';
      if (member.clientSettings.showHighlight === undefined) member.clientSettings.showHighlight = false;
      if (member.clientSettings.distanceUnit === undefined) member.clientSettings.distanceUnit = 'km';
      if (member.clientSettings.waterUnit === undefined) member.clientSettings.waterUnit = 'ml';
      if (member.photo === undefined) member.photo = '';
      // A plan name is only ever what the coach assigned: filling a blank one in
      // showed a client a program nobody gave him.
      if (member.lw && !member.lw.plan) member.lw = null;
      if (member.ld && !member.ld.plan) member.ld = null;
      if (!member.quizDate) member.quizDate = member.forms.checkin || null;
      return member;
    }
    function normalizeSeedData() {
      try {
        var storedSeq = parseInt(localStorage.getItem('zf-member-code-seq') || '0', 10);
        if (storedSeq > memberCodeSeq) memberCodeSeq = storedSeq;
        var storedBurnedCodes = JSON.parse(localStorage.getItem('zf-burned-member-codes') || '[]');
        if (Array.isArray(storedBurnedCodes)) BURNED_MEMBER_CODES = storedBurnedCodes.filter(function (code) { return /^ZF-\d+$/.test(code); });
      } catch (storageError) { /* storage unavailable: seed sequence stands */ }
      USERS.concat(POTENTIAL).forEach(function (person) {
        memberCodeSeq = Math.max(memberCodeSeq, memberCodeNumber(person.code));
      });
      BURNED_MEMBER_CODES.forEach(function (code) {
        memberCodeSeq = Math.max(memberCodeSeq, memberCodeNumber(code));
      });
      USERS.forEach(normalizeMember);
      EXERCISES_LIB.forEach(function (exercise) {
        var plain = { Beginner: 'A · Beginner', Intermediate: 'B · Intermediate', Advanced: 'C · Advanced', Expert: 'D · Expert' }[exercise.level];
        exercise.difficulty = exercise.difficulty || plain || 'A · Beginner';
        exercise.tags = exercise.tags || [exercise.muscle];
        exercise.alternates = exercise.alternates || [];
        exercise.images = exercise.images || [];
        exercise.video = exercise.video || '';
      });
      INGREDIENTS.forEach(function (ingredient) {
        ingredient.source = ingredient.source || 'Yours';
        ingredient.tags = ingredient.tags || (ingredient.kcal <= 150 ? ['Low Fat'] : ingredient.p >= 20 ? ['High Protein'] : ['Balanced']);
      });
      RECIPES.forEach(function (recipe) {
        recipe.source = recipe.source || 'Yours';
        recipe.dietTags = recipe.dietTags || (recipe.c <= 15 ? ['Low Carb'] : recipe.f <= 12 ? ['Low Fat'] : recipe.p >= 38 ? ['High Protein'] : ['Balanced']);
        recipe.ingredients = recipe.ingredients || [];
        recipe.instructions = recipe.instructions || '';
      });
      RECIPES.push(
        { n: 'Database: Grilled Turkey Plate', cat: 'Chicken', kcal: 480, p: 44, c: 30, f: 16, min: 20, col: '#475569', source: 'Database', dietTags: ['High Protein'], ingredients: [], instructions: '' },
        { n: 'Database: Light Tuna Salad', cat: 'Seafood', kcal: 320, p: 34, c: 10, f: 14, min: 10, col: '#64748b', source: 'Database', dietTags: ['Low Carb', 'Low Fat'], ingredients: [], instructions: '' }
      );
      MEALPLANS.forEach(function (plan) {
        plan.tags = plan.tags || (/Low Carb/.test(plan.n) ? ['Low Carb'] : /Fat Loss/.test(plan.n) ? ['Low Fat'] : /Muscle/.test(plan.n) ? ['High Protein'] : ['Balanced']);
        plan.weeks = plan.weeks || 1;
        plan.owner = plan.owner || COACH.name;
        plan.share = plan.share || 'Private to owner';
        plan.coverName = plan.coverName || '';
        plan.meals = plan.meals || [];
      });
      SECTIONS.forEach(function (section) {
        section.exercises = section.exercises || section.sub.split(',').map(function (name) { return name.trim(); }).filter(Boolean);
        section.sub = section.exercises.join(', ');
      });
      WORKOUTS.forEach(function (workout) {
        workout.exerciseNames = workout.exerciseNames || [];
        workout.tags = workout.tags || [];
        workout.owner = workout.owner || COACH.name;
        workout.recent = workout.recent || '1w';
      });
      TASKS_LIB.forEach(function (task) {
        task.kind = task.kind || (task.type === 'Photo' ? 'photo' : task.type === 'Form' ? 'form' : 'general');
        task.tags = task.tags || [];
        task.attachment = task.attachment || '';
        task.note = task.note || '';
        task.reminder = !!task.reminder;
        task.comments = task.comments !== false;
        task.missedReminder = task.missedReminder !== false;
        task.metrics = task.metrics || [];
        task.formName = task.formName || (task.type === 'Form' ? task.n : '');
      });
      PROGRAMS.forEach(function (program) {
        program.focus = program.focus || '';
        program.coverName = program.coverName || '';
        program.recent = program.recent || '1w';
        program.days = program.days || [];
      });
      RECIPE_BOOKS.forEach(function (recipeBook) {
        recipeBook.type = recipeBook.type || 'Interactive Book';
        recipeBook.recipeNames = recipeBook.recipeNames || RECIPES.slice(0, Math.min(recipeBook.recipes || 0, RECIPES.length)).map(function (recipe) { return recipe.n; });
      });
      SESSION_TYPES.forEach(function (sessionType) {
        sessionType.desc = sessionType.desc || '';
        sessionType.price = sessionType.price || '';
      });
      BOOKING_ACTIVITIES.forEach(function (booking) {
        var timeMatch = /(\d{1,2}:\d{2})/.exec(booking.when || '');
        booking.time = booking.time || (timeMatch ? timeMatch[1].padStart(5, '0') : '18:00');
        booking.date = booking.date || (/Tomorrow/.test(booking.when || '') ? shiftDateStr(todayStr(), 1)
          : /Yesterday/.test(booking.when || '') ? dateDaysAgo(1)
          : /2 days ago/.test(booking.when || '') ? dateDaysAgo(2)
          : todayStr());
        booking.format = booking.format || '1:1';
        booking.trainer = booking.trainer || '';
        booking.clientNote = booking.clientNote || '';
        booking.internalNote = booking.internalNote || '';
        booking.repeat = booking.repeat || '';
        booking.when = fmtDate(booking.date) + ' · ' + booking.time;
      });
      BOOKING_SCHEDULES.forEach(function (schedule) {
        if (!schedule.days) schedule.days = AVAILABILITY.map(function (day) {
          return { d: day.d, on: day.on, from: day.from, to: day.to };
        });
      });
      FORUMS.forEach(function (forum) {
        forum.desc = forum.desc || '';
        forum.memberChoice = forum.memberChoice || 'All clients';
        forum.posts = forum.posts || [];
        forum.posts.forEach(function (post) { post.attachment = post.attachment || ''; });
      });
      PACKAGES.forEach(function (packageRecord) {
        packageRecord.desc = packageRecord.desc || '';
        packageRecord.price = packageRecord.price || '';
      });
      ONBOARDING_CARDS.forEach(function (onboardingCard) {
        onboardingCard.target = onboardingCard.target || onboardingCard.meta || '';
      });
      INGREDIENTS.forEach(function (ingredient) {
        ingredient.category = ingredient.category || '';
        ingredient.unit = ingredient.unit || 'Gram';
        ingredient.amount = ingredient.amount || '100 g';
        ingredient.nutrients = ingredient.nutrients || {};
      });
      DATABASE_INGREDIENTS.forEach(function (ingredient) {
        if (!INGREDIENTS.some(function (existingIngredient) { return existingIngredient.n === ingredient.n; })) {
          INGREDIENTS.push({
            n: ingredient.n, kcal: ingredient.kcal, p: ingredient.p, c: ingredient.c, f: ingredient.f,
            source: 'Database', tags: ['Balanced'], category: '', unit: 'Gram', amount: '100 g', nutrients: {}
          });
        }
      });
    }
    // A status is stored as one word and shown in the reader's language. The
    // colour is decided by the stored word; only the label is translated, so a
    // screen in Arabic never shows "COMPLETED" and one in English never shows
    // Arabic.
    // Named for the badge, not for "a status": columns.js already owns statusLabel
    // for the connection filters, and a second function of that name silently won.
    var BADGE_STATUS_LABELS = {
      done: 'status.done', paid: 'status.paid', active: 'status.active',
      pending: 'status.pending', sent: 'status.sent', completed: 'status.completed'
    };
    function badgeStatusLabel(v) {
      var word = String(v == null ? '' : v).trim();
      var key = BADGE_STATUS_LABELS[word.toLowerCase()];
      if (!key) return word;
      var label = tr(key);
      return label === key ? word : label;
    }
    function statusBadge(v) {
      var word = String(v == null ? '' : v).trim().toLowerCase();
      var label = esc(badgeStatusLabel(v));
      if (word === 'done' || word === 'paid' || word === 'active' || word === 'completed') return '<span class="badge green">' + label + '</span>';
      if (word === 'pending' || word === 'sent') return '<span class="badge amber">' + label + '</span>';
      return '<span class="badge grey">' + label + '</span>';
    }
    /* Named locks so stacked overlays keep the page frozen until the last one closes */
    var scrollLocks = {};
    var savedScrollStyles = null;
    function acquireScrollLock(key) {
      if (scrollLocks[key]) return;
      var first = !Object.keys(scrollLocks).length;
      scrollLocks[key] = true;
      if (!first) return;
      var body = document.body, root = document.documentElement;
      savedScrollStyles = {
        bodyOverflow: body.style.overflow || '', rootOverflow: root.style.overflow || '',
        bodyPaddingRight: body.style.paddingRight || ''
      };
      var scrollbarWidth = window.innerWidth - root.clientWidth;
      if (scrollbarWidth > 0) body.style.paddingRight = scrollbarWidth + 'px';
      body.style.overflow = 'hidden';
      root.style.overflow = 'hidden';
    }
    function releaseScrollLock(key) {
      if (!scrollLocks[key]) return;
      delete scrollLocks[key];
      if (Object.keys(scrollLocks).length || !savedScrollStyles) return;
      document.body.style.overflow = savedScrollStyles.bodyOverflow;
      document.documentElement.style.overflow = savedScrollStyles.rootOverflow;
      document.body.style.paddingRight = savedScrollStyles.bodyPaddingRight;
      savedScrollStyles = null;
    }
    function openDrawer(which) {
      var s = document.querySelector(which === 'member' ? '.member-nav' : '.sidebar');
      var sc = document.querySelector('.scrim');
      if (s) s.classList.add('open');
      if (sc) sc.classList.add('show');
      acquireScrollLock('drawer');
    }
    function closeDrawers() {
      document.querySelectorAll('.sidebar.open, .member-nav.open, .ev-side.open').forEach(function (el) { el.classList.remove('open'); });
      var sc = document.querySelector('.scrim');
      if (sc) sc.classList.remove('show');
      releaseScrollLock('drawer');
    }

    var LOGIN_MODE = 'signin';
    // A link opened inside WhatsApp, Instagram or Facebook runs in a browser that
    // throws its storage away when the tab closes, so a sign-in never survives the
    // visit and the same person types the same password every time. Say it where
    // the password is typed, and offer the way out to the real browser.
    function inAppBrowser() {
      var ua = navigator.userAgent || '';
      if (/WhatsApp/i.test(ua)) return 'whatsapp';
      if (/Instagram/i.test(ua)) return 'instagram';
      if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'facebook';
      if (/Messenger/i.test(ua)) return 'messenger';
      if (/\bwv\b/i.test(ua)) return 'android';
      return null;
    }
    function lastSignInEmail() {
      try { return localStorage.getItem('zf.last.email') || ''; } catch (err) { return ''; }
    }
    function inAppBannerHtml() {
      if (!inAppBrowser()) return '';
      var here = APP_URL + (location.pathname === '/' ? '/' : location.pathname);
      var host = here.replace(/^https?:\/\//, '');
      var android = /Android/i.test(navigator.userAgent || '');
      var escapeLink = android
        ? '<a class="btn sm" href="intent://' + esc(host) + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' +
          encodeURIComponent(here) + ';end" style="white-space:nowrap">' + esc(tr('auth.inAppOpen')) + '</a>'
        : '';
      return '<div class="inapp-note" role="status"><span>' + esc(tr('auth.inAppWarning')) + '</span>' + escapeLink + '</div>';
    }
    function renderLogin(message) {
      S.role = null;
      var brand = (SETTINGS && SETTINGS.brand_name) || 'ZF Coaching';
      var mode = LOGIN_MODE;
      var signin = mode === 'signin';
      var signup = mode === 'signup';
      var activate = mode === 'activate';
      var heading = signin ? tr('auth.welcomeBack') : (signup ? tr('auth.createAccountTitle') : tr('auth.setUpAccountTitle'));
      var lede = signin
        ? tr('auth.signInHint')
        : (signup
          ? tr('auth.signUpHint')
          : tr('auth.inviteHint'));
      app.innerHTML =
      '<div class="login-wrap"><div class="login-card">' +
        '<div class="brand"><div class="brand-mark">ZF</div><div><div class="brand-name">' + esc(brand) + '</div><div class="brand-sub">' + tr('auth.tagline') + '</div></div></div>' +
        inAppBannerHtml() +
        '<h1>' + heading + '</h1>' +
        '<p class="lede">' + lede + '</p>' +
        (message ? '<p class="lede" style="color:var(--red);background:var(--red-soft);border-radius:8px;padding:.55rem .8rem">' + esc(message) + '</p>' : '') +
        '<form class="login-form" id="login-form">' +
          (signup ? '<div><label class="field" for="login-name">' + tr('auth.yourName') + '</label>' +
          '<input class="input" id="login-name" type="text" required placeholder="' + tr('auth.fullNamePlaceholder') + '" autocomplete="name" /></div>' : '') +
          // The invite path is two steps as well: the code is checked before any
          // password field appears, so a wrong code is answered where it was
          // typed instead of after the same password has been typed twice.
          (activate ? '<div id="invite-step1">' +
            '<p class="login-note" style="margin-bottom:.6rem">' + tr('invite.step1Hint') + '</p>' : '') +
          '<div><label class="field" for="login-email">' + tr('auth.emailAddress') + '</label>' +
          '<input class="input" id="login-email" type="email" required value="' + esc(lastSignInEmail()) + '" placeholder="' + (activate ? tr('reset.phEmail') : 'you@example.com') + '" autocomplete="email" /></div>' +
          (signup ? '<div><label class="field" for="login-phone">' + tr('auth.phoneNumber') + '</label>' +
          '<input class="input" id="login-phone" type="tel" required placeholder="01 234 567 890" autocomplete="tel" /></div>' : '') +
          (activate ?
            '<div><label class="field" for="login-code">' + tr('auth.inviteCode') + '</label>' +
            '<input class="input" id="login-code" type="text" required placeholder="' + tr('invite.phCode') + '" autocomplete="one-time-code" />' +
            '<p class="login-note" id="invite-email-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
            '<p class="login-note" id="invite-code-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
            '<button type="button" class="btn primary sm" id="invite-check" style="width:100%;margin-top:.6rem">' + tr('invite.check') + '</button>' +
            '</div></div>' : '') +
          (activate ? '<div id="invite-step2" style="display:none">' +
            '<p class="login-note" style="margin-bottom:.6rem">' + tr('invite.step2Hint') + '</p>' +
            '<label class="field" for="login-pass">' + tr('auth.choosePassword') + '</label>' +
            '<input class="input" id="login-pass" type="password" placeholder="' + tr('reset.phPassword') + '" autocomplete="new-password" />' +
            '<label class="field" for="login-pass2" style="margin-top:.5rem">' + tr('auth.repeatPassword') + '</label>' +
            '<input class="input" id="login-pass2" type="password" placeholder="' + tr('reset.phConfirm') + '" autocomplete="new-password" />' +
            '<p class="login-note" id="invite-pass-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
            '<button type="button" class="btn primary sm" id="invite-create" style="width:100%;margin-top:.7rem">' + tr('auth.createMyPassword') + '</button>' +
            '<p class="login-note" style="margin-top:.55rem"><button type="button" class="linklike" id="invite-change-email">' + tr('reset.changeEmail') + '</button></p>' +
            '</div>' : '') +
          (activate ? '' :
          '<div><label class="field" for="login-pass">' + (signin ? tr('authUi.password') : tr('auth.choosePassword')) + '</label>' +
          '<input class="input" id="login-pass" type="password" required placeholder="••••••••" autocomplete="' + (signin ? 'current-password' : 'new-password') + '" /></div>' +
          (signin ? '' :
          '<div><label class="field" for="login-pass2">' + tr('auth.repeatPassword') + '</label>' +
          '<input class="input" id="login-pass2" type="password" required placeholder="••••••••" autocomplete="new-password" /></div>') +
          '<button class="btn primary" type="submit" id="login-submit" style="width:100%">' +
            (signin ? tr('auth.signIn') : (signup ? tr('auth.createMyAccount') : tr('auth.createMyPassword'))) + '</button>') +
        '</form>' +
        '<p class="login-note" style="margin-top:.8rem">' +
          // An account is made from "Start now" on the landing page, and the way
          // back in for a new member is the invite code. The sign-in screen keeps
          // one door to that, so it never shows two ways to do the same thing.
          (signin
            ? '<button type="button" class="btn ghost sm" id="login-switch" style="width:100%">' + tr('auth.firstTimeUseInvite') + '</button>'
            : '<button type="button" class="btn ghost sm" id="login-switch" style="width:100%">' +
              (signup ? tr('auth.alreadyHaveAccount') : tr('auth.alreadyHavePassword')) + '</button>') +
        '</p>' +
        (signin ? '<div style="margin-top:.6rem">' +
          '<button type="button" class="btn ghost sm" id="login-forgot" style="width:100%">' + tr('auth.forgotPassword') + '</button>' +
          // One step at a time: the code box and the new password do not exist until
          // a code has been asked for. Every message is written under the field it
          // belongs to, in the reader's language, and nothing ever says whether an
          // address has an account.
          '<div id="login-reset" style="display:none;margin-top:.6rem;padding:.9rem;border:1px solid var(--line);border-radius:10px">' +
            '<div id="reset-step1">' +
              '<p class="login-note" style="margin-bottom:.6rem">' + tr('reset.step1Hint') + '</p>' +
              '<label class="field" for="reset-email">' + tr('auth.emailAddress') + '</label>' +
              '<input class="input" id="reset-email" type="email" placeholder="' + tr('reset.phEmail') + '" autocomplete="email" />' +
              '<p class="login-note" id="reset-email-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
              '<button type="button" class="btn primary sm" id="reset-send" style="width:100%;margin-top:.6rem">' + tr('reset.sendCode') + '</button>' +
            '</div>' +
            '<div id="reset-step2" style="display:none">' +
              '<p class="login-note" id="reset-neutral" style="margin-bottom:.6rem">' + tr('reset.neutral') + '</p>' +
              '<label class="field" for="reset-code">' + tr('reset.codeLabel') + '</label>' +
              '<input class="input" id="reset-code" type="text" inputmode="numeric" placeholder="' + tr('reset.phCode') + '" autocomplete="one-time-code" />' +
              '<p class="login-note" id="reset-code-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
              '<label class="field" for="reset-new" style="margin-top:.5rem">' + tr('auth.newPassword') + '</label>' +
              '<input class="input" id="reset-new" type="password" placeholder="' + tr('reset.phPassword') + '" autocomplete="new-password" />' +
              '<label class="field" for="reset-new2" style="margin-top:.5rem">' + tr('reset.confirmPassword') + '</label>' +
              '<input class="input" id="reset-new2" type="password" placeholder="' + tr('reset.phConfirm') + '" autocomplete="new-password" />' +
              '<p class="login-note" id="reset-pass-error" style="display:none;color:var(--red);margin-top:.3rem"></p>' +
              '<button type="button" class="btn primary sm" id="reset-submit" style="width:100%;margin-top:.7rem">' + tr('auth.setMyPassword') + '</button>' +
              '<p class="login-note" style="margin-top:.55rem;display:flex;gap:.6rem;flex-wrap:wrap;justify-content:space-between">' +
                '<button type="button" class="linklike" id="reset-resend">' + tr('reset.resend') + '</button>' +
                '<button type="button" class="linklike" id="reset-change-email">' + tr('reset.changeEmail') + '</button>' +
              '</p>' +
              '<p class="login-note" id="reset-wait" style="display:none;margin-top:.3rem"></p>' +
            '</div>' +
          '</div></div>' : '') +
        '<div data-install-gate>' +
          '<button class="btn install-btn-inline" type="button" data-install>' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/></svg>' +
            ' <span data-install-label>' + tr('auth.installApp') + '</span></button>' +
          '<p class="login-note" style="margin-top:.55rem" data-install-note>' + tr('auth.installAppHint') + '</p>' +
        '</div>' +
      '</div></div>';
      var switcher = document.getElementById('login-switch');
      if (switcher) switcher.addEventListener('click', function () {
        LOGIN_MODE = (mode === 'signin') ? 'activate' : 'signin';
        renderLogin();
      });
      document.getElementById('login-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        // The invite path has its own buttons and checks its code first.
        if (activate) return;
        var emailValue = document.getElementById('login-email').value.trim().toLowerCase();
        var passwordValue = document.getElementById('login-pass').value;
        var submit = document.getElementById('login-submit');
        if (!emailValue || !passwordValue) return;
        submit.disabled = true;
        submit.textContent = signin ? tr('auth.signingIn') : tr('auth.saving');
        if (signin) {
          API.post('/api/auth/login', { email: emailValue, password: passwordValue })
            .then(function (payload) { return startSession(payload); })
            .catch(function (err) { renderLogin(err.message || tr('auth.signInFailed')); });
          return;
        }
        var repeat = document.getElementById('login-pass2').value;
        if (passwordValue !== repeat) { renderLogin(tr('invite.errMismatch')); return; }
        if (signup) {
          var nameValue = document.getElementById('login-name').value.trim();
          var phoneValue = document.getElementById('login-phone').value.trim();
          if (!nameValue) { renderLogin(tr('auth.enterName')); return; }
          if (!phoneValue) { renderLogin(tr('auth.enterPhone')); return; }
          API.post('/api/auth/signup', { name: nameValue, email: emailValue, phone: phoneValue, password: passwordValue })
            .then(function (payload) { return startSession(payload); })
            .catch(function (err) { renderLogin(err.message || tr('auth.couldNotCreateAccount')); });
          return;
        }
        var code = document.getElementById('login-code').value.trim();
        API.post('/api/auth/activate', { email: emailValue, code: code, password: passwordValue })
          .then(function (payload) { return startSession(payload); })
          .catch(function (err) { renderLogin(err.message || tr('auth.inviteCodeInvalid')); });
      });
    }
    var FORM_QUESTION_TYPES = ['Welcome screen', 'Short text', 'Long text', 'Choice', 'Multiple choice', 'Yes / No', 'Signature', 'Image and text', 'Number', 'Date', 'Rating', 'Photo upload'];
    function questionImageHtml(question) {
      return question.image ? '<img class="form-question-image" src="' + esc(question.image) + '" alt="" />' : '';
    }
    function formAnswerHtml(value) {
      var text = String(value == null ? '' : value);
      return text.indexOf('data:image/') === 0
        ? '<img class="signature-answer" src="' + esc(text) + '" alt="Client signature" />'
        : esc(text);
    }
    var INITIAL_FORM_QUESTIONS = [
      { type: 'Welcome screen', text: 'Welcome to ZF Coaching, tell us about yourself so we can build your plan.', options: [], required: false },
      { type: 'Short text', text: 'Full name', options: [], required: true },
      { type: 'Date', text: 'Date of birth', options: [], required: true },
      { type: 'Choice', text: 'Gender', options: ['Male', 'Female'], required: true },
      { type: 'Number', text: 'Height (cm)', options: [], required: true },
      { type: 'Number', text: 'Current weight (kg)', options: [], required: true },
      { type: 'Choice', text: 'Primary fitness goal', options: ['Fat loss', 'Muscle gain', 'Strength', 'General fitness', 'Sports performance'], required: true },
      { type: 'Choice', text: 'Training experience', options: ['Beginner (under 6 months)', 'Intermediate (6 months to 2 years)', 'Advanced (over 2 years)'], required: true },
      { type: 'Choice', text: 'Where will you train?', options: ['Gym', 'Home', 'Both'], required: true },
      { type: 'Number', text: 'How many days per week can you train?', options: [], required: true },
      { type: 'Long text', text: 'Any injuries, medical conditions or medications we should know about?', options: [], required: false },
      { type: 'Long text', text: 'Food allergies or foods you cannot eat?', options: [], required: false },
      { type: 'Long text', text: 'Anything else your coach should know?', options: [], required: false }
    ];
    var WEEKLY_FORM_QUESTIONS = [
      { type: 'Number', text: 'Current weight (kg)', options: [], required: true },
      { type: 'Rating', text: 'How was your training this week? (1-10)', options: [], required: true },
      { type: 'Choice', text: 'How well did you follow the diet plan?', options: ['Fully', 'Mostly', 'Half', 'Barely'], required: true },
      { type: 'Number', text: 'Average sleep hours per night', options: [], required: false },
      { type: 'Choice', text: 'Energy levels this week', options: ['High', 'Normal', 'Low'], required: false },
      { type: 'Long text', text: 'Any pain, injury or difficulty this week?', options: [], required: false },
      { type: 'Long text', text: 'What went well this week?', options: [], required: false },
      { type: 'Photo upload', text: 'Progress photos (front, side, back)', options: [], required: false }
    ];
    function formQuestionsNamed(name) {
      if (typeof FORMS_LIB !== 'undefined') {
        var found = FORMS_LIB.filter(function (form) {
          return form.key === name || form.n === name;
        })[0];
        if (found && found.questions) return found.questions;
      }
      return name === 'Weekly Check-in' ? WEEKLY_FORM_QUESTIONS : INITIAL_FORM_QUESTIONS;
    }
    // A stored answer is keyed by the field's name (q-0, q-1...). The coach reads
    // the question itself, in the language the page is in now, and an answer saved
    // under the old question-text key still reads.
    function answerQuestionLabel(key) {
      var match = /^q-(\d+)$/.exec(String(key || ''));
      if (!match) return key;
      var question = formQuestionsNamed(tr('member.initialForm'))[parseInt(match[1], 10)];
      return question && question.text ? question.text : key;
    }
    normalizeSeedData();
