var AppErrors = (function () {
  'use strict';

  var pending = null;
  var history = [];

  // code maps to the label 'error.<code>'; userFacing = false records it without showing the person.
  function report(code, cause, userFacing) {
    var error = new Error(code);
    error.code = code;
    error.cause = cause;
    history.push(error);
    if (userFacing !== false) pending = error;
    return error;
  }

  function take() {
    var error = pending;
    pending = null;
    return error;
  }

  function all() { return history.slice(); }

  return { report: report, take: take, all: all };
})();
