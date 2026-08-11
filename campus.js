document.querySelectorAll('[data-life-action]').forEach(button => button.addEventListener('click', () => {
  const toast = document.getElementById('toast');
  toast.textContent = button.dataset.lifeAction;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}));
