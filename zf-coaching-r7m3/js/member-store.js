var MemberStore = (function () {
  'use strict';

  var PREFIX = 'zf.member.v1.';
  var email = '';
  var memberData = null;

  // Day-keyed lists (meals, water, finished exercises) start empty each day; history lists keep everything.
  function today() {
    var now = new Date();
    return now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  }

  function daysAgo(count) {
    var day = new Date();
    day.setDate(day.getDate() - count);
    return day.getFullYear() + '-' + ('0' + (day.getMonth() + 1)).slice(-2) + '-' + ('0' + day.getDate()).slice(-2);
  }

  function starterData() {
    var weights = [90, 89.4, 89.1, 88.4, 88.1, 87.6, 87.2, 86.9, 86.6, 86.4].map(function (kg, i) { return { date: daysAgo((9 - i) * 7), kg: kg }; });
    var meals = {}, water = {};
    meals[today()] = [
      { name: 'Protein Pancakes', slot: 'Breakfast', kcal: 520, p: 38, c: 58, f: 12 },
      { name: 'Grilled Chicken Shawarma Bowl', slot: 'Lunch', kcal: 520, p: 46, c: 38, f: 18 }
    ];
    water[today()] = 1250;
    return {
      meals: meals, water: water, doneExercises: {}, finishedWorkouts: [daysAgo(1), daysAgo(3), daysAgo(5)],
      weights: weights, waterGoalMl: 2800, savedWorkouts: [], mobility: [], checkins: [], planRequests: [],
      messages: [
        { from: 'me', text: 'Hi coach, I finished Push Day. Bench felt strong today.', date: daysAgo(1) },
        { from: 'coach', text: 'Great work. Add 2.5 kg next week and send me your check-in tonight.', date: daysAgo(1) }
      ]
    };
  }

  function storageKey() { return PREFIX + email; }

  function open(memberEmail) {
    email = String(memberEmail || 'member').toLowerCase();
    memberData = starterData();
    var raw;
    try { raw = window.localStorage.getItem(storageKey()); }
    catch (error) { AppErrors.report('storageRead', error); return; }
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      Object.keys(saved).forEach(function (field) { memberData[field] = saved[field]; });
    } catch (error) {
      AppErrors.report('storageCorrupt', error);
    }
  }

  function save() {
    try { window.localStorage.setItem(storageKey(), JSON.stringify(memberData)); return true; }
    catch (error) { AppErrors.report('storageWrite', error); return false; }
  }

  function ensureOpen() { if (!memberData) open(email); }

  function mealsToday() { ensureOpen(); return memberData.meals[today()] || []; }
  function addMeal(meal) {
    ensureOpen();
    (memberData.meals[today()] = memberData.meals[today()] || []).push(meal);
    return save();
  }

  function waterToday() { ensureOpen(); return memberData.water[today()] || 0; }
  function addWater(ml) { ensureOpen(); memberData.water[today()] = Math.max(0, waterToday() + ml); return save(); }
  function resetWater() { ensureOpen(); memberData.water[today()] = 0; return save(); }
  function waterGoal() { ensureOpen(); return memberData.waterGoalMl; }
  function setWaterGoal(ml) { ensureOpen(); memberData.waterGoalMl = ml; return save(); }

  function weights() { ensureOpen(); return memberData.weights.slice(); }
  function logWeight(kg) {
    ensureOpen();
    memberData.weights = memberData.weights.filter(function (entry) { return entry.date !== today(); });
    memberData.weights.push({ date: today(), kg: kg });
    return save();
  }

  function doneToday() { ensureOpen(); return memberData.doneExercises[today()] || []; }
  function markExerciseDone(index) {
    ensureOpen();
    var done = memberData.doneExercises[today()] = doneToday();
    if (done.indexOf(index) < 0) done.push(index);
    return save();
  }
  function finishWorkout() {
    ensureOpen();
    if (memberData.finishedWorkouts.indexOf(today()) < 0) memberData.finishedWorkouts.push(today());
    return save();
  }
  function finishedWorkouts() { ensureOpen(); return memberData.finishedWorkouts.slice(); }
  function workoutsSince(days) {
    var since = daysAgo(days);
    return finishedWorkouts().filter(function (date) { return date > since; }).length;
  }
  function streakDays() {
    var finished = finishedWorkouts(), streak = 0;
    for (var back = 0; back < 60; back++) {
      if (finished.indexOf(daysAgo(back)) > -1) streak++;
      else if (back > 0) break;
    }
    return streak;
  }

  function savedWorkouts() { ensureOpen(); return memberData.savedWorkouts.slice(); }
  function saveWorkout(name, exerciseLines) { ensureOpen(); memberData.savedWorkouts.push({ name: name, items: exerciseLines, date: today() }); return save(); }

  function saveMobility(results) { ensureOpen(); memberData.mobility.push({ date: today(), results: results }); return save(); }
  function latestMobility() { ensureOpen(); return memberData.mobility[memberData.mobility.length - 1] || null; }

  function checkins() { ensureOpen(); return memberData.checkins.slice(); }
  function addCheckin(answers) { ensureOpen(); memberData.checkins.push({ date: today(), answers: answers }); return save(); }

  function planRequests() { ensureOpen(); return memberData.planRequests.slice(); }
  function requestPlan(planName) {
    ensureOpen();
    if (memberData.planRequests.indexOf(planName) < 0) memberData.planRequests.push(planName);
    return save();
  }

  function messages() { ensureOpen(); return memberData.messages.slice(); }
  function sendMessage(text) { ensureOpen(); memberData.messages.push({ from: 'me', text: text, date: today() }); return save(); }

  return {
    open: open, today: today, messages: messages, sendMessage: sendMessage,
    mealsToday: mealsToday, addMeal: addMeal,
    waterToday: waterToday, addWater: addWater, resetWater: resetWater, waterGoal: waterGoal, setWaterGoal: setWaterGoal,
    weights: weights, logWeight: logWeight,
    doneToday: doneToday, markExerciseDone: markExerciseDone, finishWorkout: finishWorkout,
    finishedWorkouts: finishedWorkouts, workoutsSince: workoutsSince, streakDays: streakDays,
    savedWorkouts: savedWorkouts, saveWorkout: saveWorkout,
    saveMobility: saveMobility, latestMobility: latestMobility,
    checkins: checkins, addCheckin: addCheckin,
    planRequests: planRequests, requestPlan: requestPlan
  };
})();
