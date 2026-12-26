// The only file that touches localStorage.
const Store = (() => {
  const PREFIX = 'ccm_';
  const get = (key, fallback = null) => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  };
  const set = (key, value) => localStorage.setItem(PREFIX + key, JSON.stringify(value));
  const remove = key => localStorage.removeItem(PREFIX + key);
  const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const list = name => get(name, []);
  const find = (name, id) => list(name).find(r => r.id === id);
  const save = (name, record) => {
    const rows = list(name);
    const i = rows.findIndex(r => r.id === record.id);
    const saved = { ...record, id: record.id || uid(name) };
    if (i < 0) rows.push(saved); else rows[i] = saved;
    set(name, rows);
    return saved;
  };
  const destroy = (name, id) => set(name, list(name).filter(r => r.id !== id));
  return { get, set, remove, uid, list, find, save, destroy };
})();
