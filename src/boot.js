// Finishes the boot screen in index.html: shows the "Ready" line, fades it out and removes it.
// `onPowered` fires as the fade starts, so the desk can power on behind it.

// Keep the boot log on screen long enough to read, even when everything is cached.
const MIN_MS = 1400;

let finished = false;

export function finishBoot({ reduced = false, onPowered = () => {} } = {}) {
  const boot = document.getElementById('boot');
  if (finished || !boot) {
    onPowered();
    return;
  }
  finished = true;
  const status = document.getElementById('boot-status');
  if (reduced) {
    boot.remove();
    onPowered();
    return;
  }
  const wait = Math.max(0, MIN_MS - performance.now());
  setTimeout(() => {
    boot.classList.add('is-done');
    if (status) status.textContent = 'Ready.';
    setTimeout(() => {
      boot.classList.add('is-hidden');
      onPowered();
      setTimeout(() => boot.remove(), 600);
    }, 450);
  }, wait);
}
