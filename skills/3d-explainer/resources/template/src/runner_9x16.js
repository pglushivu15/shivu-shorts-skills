(function () {
  'use strict';
  const vctx = document.getElementById('cv').getContext('2d');
  window.seek = (t) => window.drawReel(vctx, Math.min(window.DURATION, Math.max(0, t)));
  window.seek(0.5);
  window.READY = true;
})();
