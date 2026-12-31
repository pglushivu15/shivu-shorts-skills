/* Offline Web Audio SFX score for Engineering Diorama 3D (uses bundled lib/sound.js).
 * Keep cues aligned to your beat timestamps in src/scenes.js.
 */
window.scoreSound = function (k) {
  const D = Number(window.DURATION) || 6.0;

  // Gentle industrial daylight ambience bed (auto-suppressed when voiceover: true)
  k.bed('room', 0, D, { gain: 0.45 });
  k.bed('hum', 0, D, { gain: 0.28 });

  // Beat 1: Hydraulic lift initiation + rising mechanical roll
  k.play('press', 0.20, { gain: 0.55 });
  k.play('roller', 0.35, { dur: 1.9, gain: 0.42, minor: true });

  // Beat 2: Mechanical collar lock + valve pressurization cue
  k.play('select', 2.45, { gain: 0.50 });
  k.play('press', 2.65, { gain: 0.60 });
  k.play('boot', 3.05, { gain: 0.40, minor: true });
};
