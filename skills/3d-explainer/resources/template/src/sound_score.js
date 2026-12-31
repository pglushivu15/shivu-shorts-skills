/* Offline SFX score for 3D Documentary Explainer (uses bundled lib/sound.js)
 * Sync cues directly to your shot timestamps in src/scenes.js.
 */
window.scoreSound = function (s, D) {
  // Subtle night documentary tension bed
  if (typeof s.bed === 'function') {
    s.bed('dark_drone', 0, D, 0.28);
  }
  // Shot transition whooshes / bass hits
  if (typeof s.play === 'function') {
    if (s.sounds.includes('boom')) {
      s.play('boom', 0.08, 0.35);
      s.play('boom', 4.0, 0.28);
      s.play('boom', 10.2, 0.38); // radar vanish hit
    }
    if (s.sounds.includes('ping') || s.sounds.includes('blip')) {
      const k = s.sounds.includes('ping') ? 'ping' : 'blip';
      for (const t of [8.2, 9.0, 9.8, 10.2]) s.play(k, t, 0.24);
    }
  }
};
