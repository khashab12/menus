/* Countdown + music button for the static copy */
(function () {
  // Friday 11 Dec 2026, 3:00 PM Cairo (UTC+2)
  var TARGET = Date.UTC(2026, 11, 11, 13, 0, 0);
  var box = document.querySelector('[class*="Home_countdown__"]');
  var nums = box ? box.querySelectorAll('[class*="Home_countdownNum"]') : [];
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    if (!nums.length) return;
    var d = Math.max(0, TARGET - Date.now());
    if (d === 0) {
      box.innerHTML = '<p class="Home_countdownDone">Today is the day</p>';
      return;
    }
    var s = Math.floor(d / 1000);
    var vals = [Math.floor(s / 86400), pad(Math.floor(s % 86400 / 3600)), pad(Math.floor(s % 3600 / 60)), pad(s % 60)];
    for (var i = 0; i < nums.length; i++) if (nums[i].textContent !== String(vals[i])) nums[i].textContent = vals[i];
    box.setAttribute('aria-label', vals[0] + ' days, ' + vals[1] + ' hours and ' + vals[2] + ' minutes to go');
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  var audio = document.querySelector('audio');
  var btn = document.querySelector('[class*="Home_musicBtn"]');
  if (!audio || !btn) return;
  var on = btn.querySelector('.wm-on'), off = btn.querySelector('.wm-off');
  function sync() {
    var playing = !audio.paused;
    on.style.display = playing ? '' : 'none';
    off.style.display = playing ? 'none' : '';
    btn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }
  btn.addEventListener('click', function () {
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
  });
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
})();
