// Short, original plucked cues. Audio is created only after a player opts in.
const melodies = {
 tap: [440], choose: [587,784], start: [392,494,587,784],
 discover: [659,988], birth: [587,740,880], reward: [523,659,784,1047]
};

export function gameSound(isOn) {
 let context;
 function enable() {
  if (!isOn()) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
   context ??= new Audio();
   if (context.state === 'suspended') context.resume().catch(() => {});
  } catch { /* A browser can disallow sound for this tab. */ }
 }
 function play(cue) {
  if (!isOn() || !context || document.hidden || context.state === 'closed') return;
  const tap = cue === 'tap';
  const volume = tap ? .026 : .052;
  const length = tap ? .07 : .32;
  const time = context.currentTime;
  melodies[cue].forEach((frequency, index) => {
   const node = context.createOscillator(), gain = context.createGain();
   const start = time + index * .083;
   node.type = tap ? 'triangle' : 'sine';
   node.frequency.setValueAtTime(frequency, start);
   if (tap) node.frequency.exponentialRampToValueAtTime(275, start + length);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(volume,start + .012);
   gain.gain.exponentialRampToValueAtTime(.0001,start + length);
   node.connect(gain).connect(context.destination);
   node.start(start);
   node.stop(start + length + .01);
  });
 }
 document.addEventListener('click', event => {
  const button = event.target.closest?.('button');
  if (!isOn() || !button || button.disabled || button.id === 'soundBtn') return;
  enable();
  if (button.dataset.startMenuAction === 'continue' || button.dataset.setupAction === 'start') play('start');
  else if (button.hasAttribute('data-setup-map') || button.hasAttribute('data-roster-id')) play('choose');
  else play('tap');
 }, true);
 return {play, enable};
}
