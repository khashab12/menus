// Server errors arrive as an English sentence and, when the API sends one, a
// code. The code is the part we can translate: errors.<code> in the dictionary.
// No code, or a code the dictionary has never heard of, and the sentence the
// server wrote is shown as it came, so a new code can never blank a message.
(function () {
  function trError(code, message) {
    var fallback = message == null ? '' : String(message);
    if (!code || !window.tr) return fallback;
    var key = 'errors.' + code;
    var text = window.tr(key);
    if (!text || text === key) return fallback;
    return text;
  }
  window.trError = trError;
})();
