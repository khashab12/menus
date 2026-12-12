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
      plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
    };
    function ic(iconName, size) { return I[iconName] || ''; }

    var ADMIN_EMAIL = 'admin@zfcoaching.com';
    var MEMBER_EMAIL = 'member@zfcoaching.com';

    var S = {
      role: null,
      fromAdmin: false,
      adminPage: 'dashboard',
      clientIdx: null,
      clientTab: 'overview',
      memberPage: 'home',
      userEmail: '',
      waDisplay: SettingsStore.section('account').waDisplay,
      waNumber: String(SettingsStore.section('account').waDisplay).replace(/[^0-9]/g, ''),
      settingsSection: 'account',
      settingsTab: 'details',
      tplId: null,
      defTab: 'units',
      termQ: '',
      helpIdx: 0,
      recipeQ: '',
      recipeCat: 'All',
      programIdx: null,
      progWeek: 1,
      planIdx: null,
      exQ: '',
      exMuscle: 'All',
      nutQ: '',
      nutCat: 'All',
      userQ: '',
      waterMl: 1250,
      meals: [
        { name: 'Grilled chicken breast + rice', kcal: 540, p: 48, c: 52, f: 12 },
        { name: 'Greek yogurt + honey + walnuts', kcal: 310, p: 18, c: 28, f: 14 }
      ]
    };

    var USERS = [
      { n: 'Ahmed Samy', e: 'ahmed.samy@mail.com', ph: '+20 100 234 8810', sub: 'Premium · Monthly', left: '8D LEFT', call: 'DONE', quiz: 'COMPLETED', wo: 'COMPLETED', diet: 'COMPLETED', coach: 'Coach Karim', color: '' },
      { n: 'Sara Mahmoud', e: 'sara.m@mail.com', ph: '+20 101 552 9043', sub: 'Premium · Monthly', left: '21D LEFT', call: 'No Call', quiz: 'COMPLETED', wo: 'Pending', diet: 'COMPLETED', coach: 'Coach Nour', color: 'purple' },
      { n: 'Omar Adel', e: 'omar.adel@mail.com', ph: '+20 102 778 3315', sub: 'Basic · Monthly', left: '3D LEFT', call: 'Call First', quiz: 'Pending', wo: 'COMPLETED', diet: 'Pending', coach: '', color: 'blue' },
      { n: 'Mona Khalil', e: 'mona.k@mail.com', ph: '+20 109 441 2276', sub: 'Premium · 3 Months', left: '64D LEFT', call: 'DONE', quiz: 'COMPLETED', wo: 'COMPLETED', diet: 'COMPLETED', coach: 'Coach Karim', color: 'amber' },
      { n: 'Youssef Nabil', e: 'youssef.n@mail.com', ph: '+20 111 908 6642', sub: 'Premium · Monthly', left: '12D LEFT', call: 'No Call', quiz: 'COMPLETED', wo: 'Pending', diet: 'Pending', coach: '', color: '' },
      { n: 'Hana Tarek', e: 'hana.t@mail.com', ph: '+20 112 630 5518', sub: 'Basic · Monthly', left: '17D LEFT', call: 'Call First', quiz: 'Pending', wo: 'Pending', diet: 'COMPLETED', coach: 'Coach Salma', color: 'purple' },
      { n: 'Karim Fathy', e: 'karim.f@mail.com', ph: '+20 115 207 9904', sub: 'Premium · 6 Months', left: '150D LEFT', call: 'DONE', quiz: 'COMPLETED', wo: 'COMPLETED', diet: 'COMPLETED', coach: 'Coach Nour', color: 'blue' },
      { n: 'Nour El-Din Ali', e: 'nour.ali@mail.com', ph: '+20 100 815 4471', sub: 'Premium · Monthly', left: '6D LEFT', call: 'No Call', quiz: 'COMPLETED', wo: 'COMPLETED', diet: 'Pending', coach: '', color: 'amber' },
      { n: 'Farida Samir', e: 'farida.s@mail.com', ph: '+20 101 366 2095', sub: 'Basic · 3 Months', left: '45D LEFT', call: 'DONE', quiz: 'COMPLETED', wo: 'Pending', diet: 'COMPLETED', coach: 'Coach Karim', color: '' },
      { n: 'Mostafa Hesham', e: 'mostafa.h@mail.com', ph: '+20 102 904 7730', sub: 'Premium · Monthly', left: '9D LEFT', call: 'Call First', quiz: 'Pending', wo: 'COMPLETED', diet: 'COMPLETED', coach: 'Coach Salma', color: 'purple' },
      { n: 'Laila Omar', e: 'laila.o@mail.com', ph: '+20 109 118 5526', sub: 'Premium · Monthly', left: '26D LEFT', call: 'No Call', quiz: 'COMPLETED', wo: 'COMPLETED', diet: 'COMPLETED', coach: '', color: 'blue' },
      { n: 'Tamer Hosny Adel', e: 'tamer.h@mail.com', ph: '+20 111 475 8819', sub: 'Basic · Monthly', left: '1D LEFT', call: 'DONE', quiz: 'COMPLETED', wo: 'Pending', diet: 'Pending', coach: 'Coach Nour', color: 'amber' }
    ];

    var ISSUES = [
      { id: 'TKT-1042', t: 'Cannot upload progress photos', d: 'Member reports the app closes when attaching a photo from the gallery.', status: 'OPEN', pri: 'High', type: 'App bug', to: 'Support team', ph: '+20 100 234 8810' },
      { id: 'TKT-1041', t: 'Diet plan shows wrong calories', d: 'Meal plan total shows 1,800 kcal while the plan is set to 2,200 kcal.', status: 'WAITING', pri: 'Medium', type: 'Diet plan', to: 'Nutrition team', ph: '+20 101 552 9043' },
      { id: 'TKT-1039', t: 'Subscription renewed twice', d: 'Member was charged twice for the monthly renewal and asks for a refund of one payment.', status: 'OPEN', pri: 'High', type: 'Payments', to: 'Billing', ph: '+20 102 778 3315' },
      { id: 'TKT-1036', t: 'Change workout days from 4 to 5', d: 'Member wants to move from a 4-day split to a 5-day split starting next week.', status: 'RESOLVED', pri: 'Low', type: 'Workout plan', to: 'Coach Karim', ph: '+20 109 441 2276' }
    ];

    var HELP_VIDEOS = [
      { t: 'Create New User', explanation: 'How to create a new member account from the User Management page: add the name, email, phone number and subscription, then send the member their login details.' },
      { t: 'User Management', explanation: 'How to search, filter and manage all members using status, service, time remaining, quiz filters and follow-up filters.' },
      { t: 'User Assignment Management', explanation: 'How to assign coaches, workout plans and diet plans to members, individually or with the group task tools.' },
      { t: 'Diet Plan Details', explanation: 'How to build a diet plan, set calories and macros, add meals from the recipes database and publish it to the member.' },
      { t: 'Workout Plan Details', explanation: 'How to build a workout plan, add exercises and videos, set sets and reps, and publish it to the member.' },
      { t: 'Workout Programs', explanation: 'How to create a program, structure its weeks and training days, and assign it to members from User Management.' },
      { t: 'Exercise Library', explanation: 'How to search the exercise library by muscle group, open an exercise to check its video and instructions, and add your own filmed exercises.' },
      { t: 'Meal Plans & Recipes', explanation: 'How meal plans are built from the recipes database: set the calories and macros, then fill each day with meals from the recipes.' },
      { t: 'Unit Management', explanation: 'How to manage the units used across diet and workout plans, including grams, pieces and servings.' },
      { t: 'Issue Management', explanation: 'How to create, assign and track support issues from open to resolved, using status and priority filters.' },
      { t: 'Branding Explanation', explanation: 'How to set your logo, colors and WhatsApp number so the app carries your own brand for your members.' }
    ];

    var RECIPES = [
      { n: 'Grilled Chicken Shawarma Bowl', cat: 'Chicken', kcal: 520, p: 46, c: 38, f: 18, min: 25, col: '#c2571b' },
      { n: 'Egyptian Fatta (Light)', cat: 'Beef', kcal: 640, p: 38, c: 55, f: 28, min: 45, col: '#8a4b2a' },
      { n: 'Baked Salmon with Herbs', cat: 'Seafood', kcal: 430, p: 40, c: 6, f: 26, min: 20, col: '#b3546e' },
      { n: 'Protein Pancakes', cat: 'Breakfast', kcal: 380, p: 28, c: 42, f: 10, min: 15, col: '#c99a2e' },
      { n: 'Greek Yogurt Power Bowl', cat: 'Breakfast', kcal: 310, p: 24, c: 30, f: 9, min: 5, col: '#5b7fb3' },
      { n: 'Beef Kofta with Tahini', cat: 'Beef', kcal: 560, p: 42, c: 12, f: 36, min: 30, col: '#7a3b2e' },
      { n: 'Tuna Quinoa Salad', cat: 'Seafood', kcal: 410, p: 36, c: 34, f: 13, min: 15, col: '#3f7d6b' },
      { n: 'Chicken Caesar Wrap', cat: 'Chicken', kcal: 450, p: 38, c: 30, f: 18, min: 12, col: '#6b8e3d' },
      { n: 'Lentil Soup (Shorbet Ads)', cat: 'Vegetarian', kcal: 290, p: 16, c: 42, f: 6, min: 35, col: '#c07f24' },
      { n: 'Egg White Veggie Omelette', cat: 'Breakfast', kcal: 240, p: 26, c: 8, f: 11, min: 10, col: '#d0a92c' },
      { n: 'Shrimp Garlic Pasta', cat: 'Seafood', kcal: 510, p: 34, c: 58, f: 14, min: 22, col: '#a85b32' },
      { n: 'Turkey Meatballs in Tomato Sauce', cat: 'Chicken', kcal: 470, p: 44, c: 22, f: 21, min: 35, col: '#9c4038' },
      { n: 'Foul Medames Protein Style', cat: 'Vegetarian', kcal: 350, p: 19, c: 40, f: 12, min: 15, col: '#7d5a2e' },
      { n: 'Grilled Sea Bass with Sayadiyah Rice', cat: 'Seafood', kcal: 590, p: 45, c: 52, f: 20, min: 40, col: '#46618c' },
      { n: 'Chicken Tikka Masala (Light)', cat: 'Chicken', kcal: 480, p: 42, c: 24, f: 22, min: 35, col: '#b3541e' },
      { n: 'Cottage Cheese & Zaatar Toast', cat: 'Snacks', kcal: 260, p: 20, c: 24, f: 8, min: 8, col: '#5f7d4f' },
      { n: 'Chocolate Protein Smoothie', cat: 'Snacks', kcal: 290, p: 30, c: 26, f: 7, min: 5, col: '#5b3a29' },
      { n: 'Stuffed Zucchini (Kousa Mahshi)', cat: 'Beef', kcal: 440, p: 30, c: 36, f: 18, min: 50, col: '#4e7a3a' }
    ];

    var PROGRAMS = [
      { n: 'Push / Pull / Legs', level: 'Advanced', weeks: 12, dpw: 5, members: 412, desc: 'The main hypertrophy split: two push days, two pull days and one leg day per week, with progressive overload built into every week.', days: [
        { n: 'Day 1 — Push', ex: [['Barbell Bench Press', '4 × 8', '90 sec'], ['Incline Dumbbell Press', '3 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] },
        { n: 'Day 2 — Pull', ex: [['Deadlift', '4 × 6', '120 sec'], ['Lat Pulldown', '3 × 10', '60 sec'], ['Barbell Row', '3 × 10', '60 sec'], ['Face Pull', '3 × 15', '45 sec'], ['Barbell Curl', '3 × 12', '45 sec']] },
        { n: 'Day 3 — Legs', ex: [['Barbell Squat', '4 × 8', '120 sec'], ['Leg Press', '3 × 12', '90 sec'], ['Romanian Deadlift', '3 × 10', '60 sec'], ['Walking Lunges', '3 × 12', '60 sec'], ['Standing Calf Raise', '4 × 15', '45 sec']] },
        { n: 'Day 4 — Push B', ex: [['Incline Barbell Press', '4 × 8', '90 sec'], ['Machine Chest Fly', '3 × 12', '60 sec'], ['Arnold Press', '3 × 10', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Overhead Triceps Extension', '3 × 12', '45 sec']] },
        { n: 'Day 5 — Pull & Arms', ex: [['Pull-Ups', '4 × 8', '90 sec'], ['Seated Cable Row', '3 × 12', '60 sec'], ['Hammer Curl', '3 × 12', '45 sec'], ['Incline Dumbbell Curl', '3 × 10', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] }
      ]},
      { n: 'Upper / Lower Split', level: 'Intermediate', weeks: 8, dpw: 4, members: 268, desc: 'Four training days alternating upper and lower body — the step up from full body for members training a year or less.', days: [
        { n: 'Day 1 — Upper A', ex: [['Barbell Bench Press', '4 × 8', '90 sec'], ['Barbell Row', '4 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Barbell Curl', '3 × 12', '45 sec'], ['Triceps Pushdown', '3 × 12', '45 sec']] },
        { n: 'Day 2 — Lower A', ex: [['Barbell Squat', '4 × 8', '120 sec'], ['Leg Press', '3 × 12', '90 sec'], ['Romanian Deadlift', '3 × 10', '60 sec'], ['Standing Calf Raise', '4 × 15', '45 sec']] },
        { n: 'Day 3 — Upper B', ex: [['Incline Dumbbell Press', '3 × 10', '60 sec'], ['Lat Pulldown', '3 × 12', '60 sec'], ['Cable Lateral Raise', '3 × 14', '45 sec'], ['Hammer Curl', '3 × 12', '45 sec']] },
        { n: 'Day 4 — Lower B', ex: [['Deadlift', '4 × 6', '120 sec'], ['Walking Lunges', '3 × 12', '60 sec'], ['Leg Curl', '3 × 12', '45 sec'], ['Seated Calf Raise', '4 × 15', '45 sec']] }
      ]},
      { n: 'Full Body Foundations', level: 'Beginner', weeks: 6, dpw: 3, members: 195, desc: 'Three full-body sessions a week teaching the main movement patterns with light loads and form videos on every exercise.', days: [
        { n: 'Day 1 — Full Body A', ex: [['Goblet Squat', '3 × 10', '60 sec'], ['Push-Ups', '3 × 12', '60 sec'], ['Lat Pulldown', '3 × 12', '60 sec'], ['Plank', '3 × 40 sec', '45 sec']] },
        { n: 'Day 2 — Full Body B', ex: [['Romanian Deadlift', '3 × 10', '60 sec'], ['Overhead Shoulder Press', '3 × 10', '60 sec'], ['Seated Cable Row', '3 × 12', '60 sec'], ['Dead Bug', '3 × 10', '45 sec']] },
        { n: 'Day 3 — Full Body C', ex: [['Leg Press', '3 × 12', '60 sec'], ['Incline Push-Ups', '3 × 12', '60 sec'], ['Barbell Row', '3 × 10', '60 sec'], ['Glute Bridge', '3 × 15', '45 sec']] }
      ]},
      { n: 'Home Workout — No Equipment', level: 'All levels', weeks: 8, dpw: 4, members: 154, desc: 'Bodyweight-only program for members training at home — every exercise has a filmed video and an easier/harder option.', days: [
        { n: 'Day 1 — Strength A', ex: [['Push-Ups', '4 × 15', '60 sec'], ['Bodyweight Squat', '4 × 20', '60 sec'], ['Pike Push-Ups', '3 × 10', '60 sec'], ['Plank', '3 × 45 sec', '45 sec']] },
        { n: 'Day 2 — Conditioning', ex: [['Burpees', '4 × 12', '60 sec'], ['Mountain Climbers', '4 × 40 sec', '45 sec'], ['Walking Lunges', '3 × 16', '60 sec'], ['Dead Bug', '3 × 12', '45 sec']] },
        { n: 'Day 3 — Strength B', ex: [['Incline Push-Ups', '4 × 15', '60 sec'], ['Glute Bridge', '4 × 18', '45 sec'], ['Superman Pull', '3 × 12', '45 sec'], ['Side Plank', '3 × 30 sec', '45 sec']] },
        { n: 'Day 4 — Mobility & Core', ex: [['Cat-Cow Stretch', '2 × 10', '30 sec'], ['90/90 Hip Rotation', '2 × 8', '30 sec'], ['Dead Bug', '3 × 12', '45 sec'], ['Plank', '3 × 45 sec', '45 sec']] }
      ]}
    ];

    var EXERCISES_LIB = [
      { n: 'Barbell Bench Press', muscle: 'Chest', equip: 'Barbell', level: 'Intermediate', src: 'Filmed by ZF Coaching', col: '#2563eb', steps: ['Lie on the bench with your feet flat and shoulder blades pulled back.', 'Grip the bar just outside shoulder width and unrack it over your chest.', 'Lower the bar to mid-chest with control, then press it up until your arms are straight.'] },
      { n: 'Incline Dumbbell Press', muscle: 'Chest', equip: 'Dumbbells', level: 'Intermediate', src: 'Filmed by ZF Coaching', col: '#2563eb', steps: ['Set the bench to a 30–45° incline and sit with a dumbbell on each thigh.', 'Press the dumbbells up over your upper chest.', 'Lower slowly until your elbows are just below shoulder level, then press again.'] },
      { n: 'Push-Ups', muscle: 'Chest', equip: 'Bodyweight', level: 'Beginner', src: 'YouTube', col: '#2563eb', steps: ['Start in a high plank, hands under your shoulders, body in one straight line.', 'Lower your chest to just above the floor, keeping elbows at about 45°.', 'Push the floor away until your arms are straight.'] },
      { n: 'Deadlift', muscle: 'Back', equip: 'Barbell', level: 'Advanced', src: 'Filmed by ZF Coaching', col: '#6d28d9', steps: ['Stand with the bar over the middle of your feet, hip-width stance.', 'Hinge down, grip the bar, flatten your back and brace your core.', 'Drive through the floor and stand tall, keeping the bar close to your legs.'] },
      { n: 'Lat Pulldown', muscle: 'Back', equip: 'Cable machine', level: 'Beginner', src: 'Filmed by ZF Coaching', col: '#6d28d9', steps: ['Sit with your thighs locked under the pad and grip the bar wide.', 'Pull the bar down to your upper chest, driving your elbows down.', 'Return the bar slowly until your arms are fully extended.'] },
      { n: 'Barbell Row', muscle: 'Back', equip: 'Barbell', level: 'Intermediate', src: 'YouTube', col: '#6d28d9', steps: ['Hinge forward about 45° with a flat back and soft knees.', 'Row the bar into your lower stomach, squeezing your shoulder blades.', 'Lower the bar under control without rounding your back.'] },
      { n: 'Barbell Squat', muscle: 'Legs', equip: 'Barbell', level: 'Intermediate', src: 'Filmed by ZF Coaching', col: '#127a49', steps: ['Rest the bar on your upper back, feet shoulder width, and unrack.', 'Sit down between your heels until your thighs are at least parallel.', 'Drive through the whole foot to stand back up.'] },
      { n: 'Leg Press', muscle: 'Legs', equip: 'Machine', level: 'Beginner', src: 'Filmed by ZF Coaching', col: '#127a49', steps: ['Sit with your feet hip width on the middle of the platform.', 'Lower the platform until your knees reach about 90°.', 'Press through your heels without locking your knees.'] },
      { n: 'Romanian Deadlift', muscle: 'Legs', equip: 'Barbell', level: 'Intermediate', src: 'YouTube', col: '#127a49', steps: ['Hold the bar at hip height with a soft bend in your knees.', 'Push your hips back and slide the bar down your thighs.', 'Stop when you feel a strong hamstring stretch, then stand by driving your hips forward.'] },
      { n: 'Overhead Shoulder Press', muscle: 'Shoulders', equip: 'Barbell', level: 'Intermediate', src: 'Filmed by ZF Coaching', col: '#b97d10', steps: ['Hold the bar at shoulder height, grip just outside your shoulders.', 'Brace your core and press the bar straight overhead.', 'Lower it back to shoulder height under control.'] },
      { n: 'Cable Lateral Raise', muscle: 'Shoulders', equip: 'Cable machine', level: 'Beginner', src: 'Filmed by ZF Coaching', col: '#b97d10', steps: ['Stand side-on to a low cable and hold the handle across your body.', 'Raise your arm out to the side until it reaches shoulder height.', 'Lower slowly, keeping a slight bend in your elbow.'] },
      { n: 'Barbell Curl', muscle: 'Arms', equip: 'Barbell', level: 'Beginner', src: 'YouTube', col: '#b3546e', steps: ['Stand tall holding the bar with an underhand grip, elbows by your sides.', 'Curl the bar up without swinging your body.', 'Lower it slowly until your arms are straight.'] },
      { n: 'Triceps Pushdown', muscle: 'Arms', equip: 'Cable machine', level: 'Beginner', src: 'Filmed by ZF Coaching', col: '#b3546e', steps: ['Stand at a high cable with your elbows pinned to your sides.', 'Push the bar or rope down until your arms are fully straight.', 'Let it rise back up slowly without your elbows moving.'] },
      { n: 'Hammer Curl', muscle: 'Arms', equip: 'Dumbbells', level: 'Beginner', src: 'YouTube', col: '#b3546e', steps: ['Hold a dumbbell in each hand with your palms facing your body.', 'Curl both dumbbells up keeping the neutral grip.', 'Lower under control to full extension.'] },
      { n: 'Plank', muscle: 'Core', equip: 'Bodyweight', level: 'Beginner', src: 'Filmed by ZF Coaching', col: '#3f7d6b', steps: ['Rest on your forearms and toes with your body in one straight line.', 'Brace your abs and glutes and keep breathing steadily.', 'Hold the position without letting your hips drop.'] },
      { n: 'Dead Bug', muscle: 'Core', equip: 'Bodyweight', level: 'Beginner', src: 'YouTube', col: '#3f7d6b', steps: ['Lie on your back with arms up and knees bent at 90°.', 'Slowly extend the opposite arm and leg while pressing your lower back into the floor.', 'Return to the start and repeat on the other side.'] },
      { n: 'Burpees', muscle: 'Cardio', equip: 'Bodyweight', level: 'Intermediate', src: 'YouTube', col: '#d93a3a', steps: ['From standing, drop into a squat and place your hands on the floor.', 'Jump your feet back into a plank, then jump them forward again.', 'Stand up and finish with a small jump.'] },
      { n: 'Treadmill Intervals', muscle: 'Cardio', equip: 'Treadmill', level: 'All levels', src: 'Filmed by ZF Coaching', col: '#d93a3a', steps: ['Warm up with 5 minutes of easy walking.', 'Run hard for 1 minute, then walk for 2 minutes — repeat for the set rounds.', 'Cool down with 5 minutes of easy walking.'] }
    ];

    var MEALPLANS = [
      { n: 'Balanced — 2,200 kcal', kcal: 2200, p: 165, c: 220, f: 73, members: 986, desc: 'The default plan for most members: balanced macros, four meals a day, built from the recipes database.', meals: [['Breakfast', 'Protein Pancakes + Greek yogurt', 690, 52, 68, 22], ['Lunch', 'Grilled Chicken Shawarma Bowl', 520, 46, 38, 18], ['Snack', 'Chocolate Protein Smoothie', 290, 30, 26, 7], ['Dinner', 'Baked Salmon with Herbs + rice', 700, 37, 88, 26]] },
      { n: 'Fat Loss — 1,800 kcal', kcal: 1800, p: 170, c: 150, f: 58, members: 743, desc: 'High-protein deficit plan that keeps members full: lean protein at every meal and vegetables with lunch and dinner.', meals: [['Breakfast', 'Egg White Veggie Omelette', 240, 26, 8, 11], ['Lunch', 'Tuna Quinoa Salad', 410, 36, 34, 13], ['Snack', 'Greek Yogurt Power Bowl', 310, 24, 30, 9], ['Dinner', 'Grilled Chicken Breast + vegetables', 840, 84, 78, 25]] },
      { n: 'Muscle Gain — 2,800 kcal', kcal: 2800, p: 190, c: 330, f: 80, members: 388, desc: 'Surplus plan for hard gainers: calorie-dense meals and a pre-workout snack on top of the four main meals.', meals: [['Breakfast', 'Egyptian Fatta (Light)', 640, 38, 55, 28], ['Lunch', 'Beef Kofta with Tahini + rice', 760, 48, 62, 32], ['Snack', 'Chocolate Protein Smoothie + banana', 420, 32, 52, 8], ['Dinner', 'Shrimp Garlic Pasta', 980, 62, 161, 12]] },
      { n: 'Low Carb — 1,900 kcal', kcal: 1900, p: 175, c: 90, f: 92, members: 256, desc: 'Lower-carb plan keeping protein high: carbs are placed around training, the rest of the day runs on protein, vegetables and healthy fats.', meals: [['Breakfast', 'Foul Medames Protein Style', 350, 19, 40, 12], ['Lunch', 'Chicken Caesar Wrap', 450, 38, 30, 18], ['Snack', 'Cottage Cheese & Zaatar Toast', 260, 20, 24, 8], ['Dinner', 'Grilled Sea Bass with vegetables', 840, 98, 0, 54]] }
    ];

    var MEMBER_PAGES = [
      { id: 'home', t: 'Home page', d: 'Daily overview, today\'s workout and meals' },
      { id: 'features', t: 'Features', d: 'Everything included in your plan' },
      { id: 'workout', t: 'Workout Dashboard', d: 'Today\'s session, week schedule and history' },
      { id: 'diet', t: 'Diet Dashboard', d: 'Calories, macros and today\'s meals' },
      { id: 'add-diet', t: 'Add Diet Entry', d: 'Log a meal from the recipes database' },
      { id: 'sleep', t: 'Sleep Analysis', d: 'Sleep duration, quality and stages' },
      { id: 'weight', t: 'Weight Tracker', d: 'Weight log and progress chart' },
      { id: 'water', t: 'Water Tracker', d: 'Daily water intake vs goal' },
      { id: 'activity', t: 'Activity & Steps', d: 'Steps, distance and active minutes' },
      { id: 'insights', t: 'Progress Insights', d: 'Insights on your progress' },
      { id: 'scanner', t: 'Nutrition Scanner', d: 'Scan food and get calories and macros' },
      { id: 'physique', t: 'Physique Analyzer', d: 'Estimate body composition from photos' },
      { id: 'alternatives', t: 'Food Alternatives', d: 'Swap any food for a healthier option' },
      { id: 'bio-age', t: 'Biological Age', d: 'Your biological vs chronological age' },
      { id: 'strength', t: 'Strength Test', d: 'Bench press and leg press 1RM (ACSM)' },
      { id: 'endurance', t: 'Endurance Test', d: '12-minute Cooper run test' },
      { id: 'mobility', t: 'Mobility Test', d: 'Joint mobility screening' },
      { id: 'water-calc', t: 'Water Intake Calculator', d: 'Your personal daily water target' },
      { id: 'bmr', t: 'BMR Calculator', d: 'Basal metabolic rate' },
      { id: 'mifflin', t: 'Mifflin Calc', d: 'Mifflin-St Jeor calories and TDEE' }
    ];

    var app = document.getElementById('app');
    function esc(text) { return String(text == null ? '' : text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function initials(fullName) { return fullName.split(' ').map(function (word) { return word[0]; }).slice(0, 2).join('').toUpperCase(); }
    function toast(msg) {
      var toastRoot = document.getElementById('toast-root');
      toastRoot.innerHTML = '<div class="toast">' + esc(msg) + '</div>';
      setTimeout(function () { toastRoot.innerHTML = ''; }, 3200);
    }
    function waLink(num) { return 'https://wa.me/' + String(num).replace(/[^0-9]/g, ''); }
    function statusBadge(status) {
      if (status === 'COMPLETED') return '<span class="badge green">' + I.check + ' COMPLETED</span>';
      if (status === 'DONE') return '<span class="badge red">DONE</span>';
      if (status === 'Call First') return '<span class="badge amber">Call First</span>';
      if (status === 'No Call') return '<span class="badge grey">No Call</span>';
      return '<span class="badge amber">' + esc(status) + '</span>';
    }
    function openDrawer(which) {
      var drawer = document.querySelector(which === 'member' ? '.member-nav' : '.sidebar');
      var sc = document.querySelector('.scrim');
      if (drawer) drawer.classList.add('open');
      if (sc) sc.classList.add('show');
    }
    function closeDrawers() {
      document.querySelectorAll('.sidebar.open, .member-nav.open').forEach(function (drawer) { drawer.classList.remove('open'); });
      var sc = document.querySelector('.scrim');
      if (sc) sc.classList.remove('show');
    }

    function applyBranding() {
      var color = SettingsStore.section('account').primaryColor;
      if (/^#[0-9a-f]{6}$/i.test(color || '')) {
        document.documentElement.style.setProperty('--green', color);
        var themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute('content', color);
      }
    }
    applyBranding();

    function renderLogin() {
      S.role = null;
      app.innerHTML =
      '<div class="login-wrap"><div class="login-card">' +
        '<div class="brand"><div class="brand-mark">ZF</div><div><div class="brand-name">ZF Coaching</div><div class="brand-sub">Fitness coaching platform</div></div></div>' +
        '<h1>Welcome back</h1>' +
        '<p class="lede">Sign in with your email. The admin email opens the Admin console; any other email opens the Member app.</p>' +
        '<form class="login-form" id="login-form">' +
          '<div><label class="field" for="login-email">Email address</label>' +
          '<input class="input" id="login-email" type="email" required placeholder="you@example.com" autocomplete="email" /></div>' +
          '<div><label class="field" for="login-pass">Password</label>' +
          '<input class="input" id="login-pass" type="password" placeholder="••••••••" autocomplete="current-password" /></div>' +
          '<button class="btn primary" type="submit" style="width:100%">Sign in</button>' +
        '</form>' +
        '<div class="access-box"><h3>Accounts — tap to fill</h3>' +
          '<div class="access-acct"><div><div class="who">Admin (owner)</div><div class="mail">' + ADMIN_EMAIL + '</div></div>' +
          '<button class="btn sm" type="button" data-fill="' + ADMIN_EMAIL + '">Use admin</button></div>' +
          '<div class="access-acct"><div><div class="who">Member</div><div class="mail">' + MEMBER_EMAIL + '</div></div>' +
          '<button class="btn sm" type="button" data-fill="' + MEMBER_EMAIL + '">Use member</button></div>' +
        '</div>' +
        '<p class="login-note">Sign in with the email address registered for your account.</p>' +
        '<button class="btn install-btn-inline" type="button" data-install>' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/></svg>' +
          ' Install app — Add to Home Screen</button>' +
        '<p class="login-note" style="margin-top:.55rem">Add ZF Coaching to your phone home screen and open it like an app, without the browser bar.</p>' +
      '</div></div>';
      if (typeof bindInstallButtons === 'function') bindInstallButtons();
      document.querySelectorAll('[data-fill]').forEach(function (button) {
        button.addEventListener('click', function () { document.getElementById('login-email').value = button.getAttribute('data-fill'); document.getElementById('login-pass').focus(); });
      });
      document.getElementById('login-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var em = document.getElementById('login-email').value.trim().toLowerCase();
        if (!em) return;
        S.userEmail = em;
        if (em === ADMIN_EMAIL) { S.role = 'admin'; S.fromAdmin = false; S.adminPage = 'dashboard'; renderAdmin(); }
        else { S.role = 'member'; S.fromAdmin = false; S.memberPage = 'home'; renderMember(); }
      });
    }

    function failureMessage(fallbackKey, vars) {
      var error = AppErrors.take();
      return error ? T('error.' + error.code) : T(fallbackKey, vars);
    }
    function saved(stored, msgKey, vars) { toast(stored === false ? failureMessage('common.saveFailed') : T(msgKey || 'common.saved', vars)); }

    function fieldValue(id) { var field = document.getElementById(id); return field ? field.value.trim() : ''; }

    function statCard(lbl, num, delta, color) {
      return '<div class="card stat-card"><div class="lbl">' + lbl + '</div><div class="num">' + num + '</div><div class="delta" style="color:var(--' + (color || 'green-dark') + ')">' + delta + '</div></div>';
    }

    function daysLeft(user) { var match = /(\d+)/.exec(user.left || ''); return match ? parseInt(match[1], 10) : 9999; }

    function daysBadge(user) {
      var days = daysLeft(user);
      var cls = days <= 7 ? 'red' : days <= 30 ? 'amber' : 'green';
      return '<span class="badge ' + cls + '">' + esc(user.left) + '</span>';
    }

    function chip(label, active) { return '<button class="chip' + (active ? ' on' : '') + '" data-chip>' + esc(label) + '</button>'; }

    function quizPanel(title, icon) {
      return '<div class="card quiz-panel"><h3><span class="icon-tile" style="width:32px;height:32px">' + ic(icon) + '</span>' + title + '</h3>' +
        '<div class="mini">STATUS</div><div class="chip-row">' + chip('All', true) + chip('Completed') + chip('Pending') + chip('Not started') + '</div>' +
        '<div class="mini">WORKOUT</div><div class="chip-row">' + chip('Assigned') + chip('Not assigned') + '</div>' +
        '<div class="mini">DIET</div><div class="chip-row">' + chip('Assigned') + chip('Not assigned') + '</div>' +
        '<div class="mini">CALL STATUS</div><div class="chip-row">' + chip('No Call') + chip('Call First') + chip('Done') + chip('No Call or Done') + '</div></div>';
    }

    function followRow(name, desc, badge) {
      return '<div class="follow-row"><div class="avatar">' + initials(name) + '</div><div style="flex:1;min-width:180px"><div style="font-weight:700;font-size:.92rem">' + esc(name) + '</div><div style="color:var(--ink-2);font-size:.86rem">' + esc(desc) + '</div></div>' + statusBadge(badge) + '</div>';
    }

    function dayWord(count) { return count + ' day' + (count === 1 ? '' : 's'); }

    function countLine(shown, total, noun) { return (shown ? '1 - ' + shown : '0') + ' of ' + total + ' ' + noun; }
