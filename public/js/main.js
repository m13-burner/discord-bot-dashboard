// Auto-dismiss alerts that have a data-autodismiss attribute (value = ms)
document.querySelectorAll('[data-autodismiss]').forEach(el => {
  const delay = parseInt(el.dataset.autodismiss, 10) || 4000;
  setTimeout(() => {
    el.style.transition = 'opacity 0.4s ease';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 400);
  }, delay);
});
