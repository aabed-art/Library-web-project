/* Shared browser storage layer. All page scripts use this API. */
const Storage = (() => {
  const PREFIX = 'readingRoom_';
  const nextKey = table => `${PREFIX}${table}_nextId`;
  function getAll(table) {
    try {
      const value = localStorage.getItem(`${PREFIX}${table}`);
      if (!value) return [];
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) { console.warn(`Could not read ${table}; using an empty table.`, error); return []; }
  }
  function save(table, rows) { localStorage.setItem(`${PREFIX}${table}`, JSON.stringify(rows)); }
  function getById(table, id) { return getAll(table).find(row => String(row.id) === String(id)) || null; }
  function insert(table, record) {
    const rows = getAll(table);
    let next = Number(localStorage.getItem(nextKey(table)) || 1);
    if (!Number.isInteger(next) || next < 1) next = rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
    const created = { ...record, id: next };
    rows.push(created); save(table, rows); localStorage.setItem(nextKey(table), String(next + 1)); return created;
  }
  function update(table, id, changes) {
    const rows = getAll(table); const index = rows.findIndex(row => String(row.id) === String(id));
    if (index < 0) return null;
    rows[index] = { ...rows[index], ...changes, id: rows[index].id }; save(table, rows); return rows[index];
  }
  function remove(table, id) {
    const rows = getAll(table); const filtered = rows.filter(row => String(row.id) !== String(id));
    if (filtered.length === rows.length) return false; save(table, filtered); return true;
  }
  function find(table, predicate) { return getAll(table).filter(predicate); }
  return { getAll, getById, insert, update, remove, find };
})();
