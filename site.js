const menu = document.querySelector('.menu');
const links = document.querySelector('.links');
function toggleMenu(show) {
  menu.setAttribute('aria-expanded', String(show));
  links.classList.toggle('open', show);
}
menu.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('nav')) toggleMenu(false);
});

// Each date includes a Phoenix offset so the list also works outside Arizona.
function updateDates() {
  const dates = [...document.querySelectorAll('[data-start]')];
  const now = Date.now();
  dates.forEach(date => { date.hidden = Date.parse(date.dataset.start) <= now; });
  const hasDates = dates.some(date => !date.hidden);
  document.querySelectorAll('[data-upcoming]').forEach(node => { node.hidden = !hasDates; });
  // A seminar with only a date stays visible through that day in Phoenix.
  const seminars = [...document.querySelectorAll('[data-through]')];
  seminars.forEach(node => { node.hidden = now >= Date.parse(node.dataset.through); });
  document.querySelectorAll('[data-after]').forEach(node => {
    node.hidden = now < Date.parse(node.dataset.after);
  });
  document.querySelectorAll('[data-empty]').forEach(node => {
    node.hidden = hasDates || seminars.some(seminar => !seminar.hidden);
  });
}
updateDates();
window.addEventListener('pageshow', updateDates);
setInterval(updateDates, 60000);

const copyNumber = document.querySelector('.copy-number');
if (copyNumber && navigator.clipboard?.writeText) {
  const number = document.querySelector('.seminar-call').textContent.replace('Call ', '').trim();
  const label = copyNumber.querySelector('span');
  const icon = copyNumber.querySelector('img');
  const originalIcon = icon.getAttribute('src');
  let reset;
  copyNumber.hidden = false;
  copyNumber.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(number);
      label.textContent = 'Number copied';
      icon.src = 'assets/seminar/check.svg';
    } catch {
      label.textContent = number;
      const range = document.createRange();
      range.selectNodeContents(label);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    }
    reset = setTimeout(() => {
      label.textContent = 'Copy number';
      icon.src = originalIcon;
    }, 4000);
  });
}
