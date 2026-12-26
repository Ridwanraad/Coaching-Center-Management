// Later modules register themselves in Pages, e.g. Pages.students.render = el => {...}
const Pages = Object.fromEntries(['Dashboard','Students','Teachers','Batches','Attendance','Fees','Exams','Expenses','Settings']
  .map(title => [title.toLowerCase(), { title, render: el => {
    el.innerHTML = '<div class="card">This module is not built yet.</div>';
  }}]));
const $ = id => document.getElementById(id);

function route() {
  if (!Auth.loggedIn()) return showAuth();
  const key = location.hash.slice(1) in Pages ? location.hash.slice(1) : 'dashboard';
  $('auth').hidden = true;
  $('app').hidden = false;
  $('brand').textContent = Store.get('settings', {}).centerName || 'My Coaching Center';
  $('pageTitle').textContent = Pages[key].title;
  $('nav').innerHTML = Object.entries(Pages).map(([k, p]) =>
    `<a href="#${k}" ${k === key ? 'aria-current="page"' : ''}>${p.title}</a>`).join('');
  $('sidebar').classList.remove('open');
  Pages[key].render($('view'));
}

function showAuth() {
  const first = !Auth.hasAdmin();
  $('app').hidden = true;
  $('auth').hidden = false;
  $('confirmRow').hidden = !first;
  $('authTitle').textContent = first ? 'Create admin account' : 'Log in';
  $('authHint').textContent = first ? 'This account is saved only in this browser.' : '';
  $('authBtn').textContent = first ? 'Create account' : 'Log in';
  $('authError').textContent = '';
  $('authForm').reset();
}

$('authForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target.elements;
  const user = f.username.value.trim();
  const error = Auth.hasAdmin()
    ? await Auth.login(user, f.password.value)
    : await Auth.create(user, f.password.value, f.confirm.value);
  if (error) $('authError').textContent = error; else route();
});
$('logoutBtn').onclick = () => { Auth.logout(); route(); };
$('menuBtn').onclick = () => $('sidebar').classList.toggle('open');

const applyTheme = t => document.documentElement.dataset.theme = t;
applyTheme(Store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('themeBtn').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  Store.set('theme', next);
  applyTheme(next);
};
addEventListener('hashchange', route);
route();
