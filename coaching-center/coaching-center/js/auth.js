// Local screen lock only: anyone with access to the browser can read the data.
const Auth = (() => {
  const hash = async text => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
  };
  const hasAdmin = () => !!Store.get('admin');
  const loggedIn = () => hasAdmin() && Store.get('session') === true;
  async function create(username, password, confirm) {
    if (username.length < 3) return 'Username needs at least 3 characters.';
    if (password.length < 6) return 'Password needs at least 6 characters.';
    if (password !== confirm) return 'The two passwords do not match.';
    const salt = Store.uid('s');
    Store.set('admin', { username, salt, hash: await hash(salt + password) });
    Store.set('session', true);
    return '';
  }
  async function login(username, password) {
    const a = Store.get('admin');
    if (!a || a.username !== username || a.hash !== await hash(a.salt + password))
      return 'Wrong username or password.';
    Store.set('session', true);
    return '';
  }
  const logout = () => Store.remove('session');
  return { hasAdmin, loggedIn, create, login, logout };
})();
