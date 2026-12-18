/* Data layer: in-memory cache synced with Supabase.
   Reads are synchronous (from cache, filled by store.load() after login);
   writes update the cache immediately and persist to Supabase in the background. */
window.MJT = window.MJT || {};
(function (M) {
  const cache = { apps: [], reminders: [] };

  const nul = v => (v === '' || v === undefined ? null : v);
  const blank = v => (v == null ? '' : v);

  const MAPS = {
    applications: {
      cacheKey: 'apps',
      toRow: { id: 'id', company: 'company', position: 'position', location: 'location', type: 'type', salary: 'salary', status: 'status',
        appliedDate: 'applied_date', deadline: 'deadline', interviewDate: 'interview_date', source: 'source', url: 'url', contact: 'contact', notes: 'notes' },
      dates: ['appliedDate', 'deadline', 'interviewDate']
    },
    reminders: {
      cacheKey: 'reminders',
      toRow: { id: 'id', title: 'title', date: 'date', appId: 'app_id' },
      dates: ['appId']
    }
  };

  function toRow(table, obj) {
    const m = MAPS[table], row = {};
    for (const k in obj) {
      if (!(k in m.toRow)) continue;
      row[m.toRow[k]] = m.dates.includes(k) ? nul(obj[k]) : obj[k];
    }
    return row;
  }
  function fromRow(table, row) {
    const m = MAPS[table], obj = {};
    for (const k in m.toRow) obj[k] = m.dates.includes(k) ? blank(row[m.toRow[k]]) : row[m.toRow[k]];
    if (table === 'applications') obj.salary = Number(obj.salary) || 0;
    return obj;
  }

  const fail = async (err) => {
    console.error(err);
    M.toast && M.toast('Gagal menyimpan ke server: ' + (err.message || err));
    await M.store.load();            // resync with the server
    M.router && M.router.refresh();
  };
  const run = p => p.then(r => { if (r.error) return fail(r.error); }).catch(fail);

  function collection(table) {
    const key = MAPS[table].cacheKey;
    const sb = () => M.sb;
    return {
      all: () => cache[key].slice(),
      get: id => cache[key].find(x => x.id === id),
      add(item) {
        item.id = item.id || M.util.uid();
        cache[key].push(item);
        run(sb().from(table).insert(toRow(table, item)));
        return item;
      },
      addMany(items) {
        items.forEach(i => { i.id = i.id || M.util.uid(); cache[key].push(i); });
        return sb().from(table).insert(items.map(i => toRow(table, i)));
      },
      update(id, patch) {
        const i = cache[key].findIndex(x => x.id === id);
        if (i < 0) return null;
        cache[key][i] = Object.assign({}, cache[key][i], patch);
        run(sb().from(table).update(toRow(table, patch)).eq('id', id));
        return cache[key][i];
      },
      remove(id) {
        cache[key] = cache[key].filter(x => x.id !== id);
        if (table === 'applications') cache.reminders = cache.reminders.filter(r => r.appId !== id);
        run(sb().from(table).delete().eq('id', id));
      }
    };
  }

  M.store = {
    apps: collection('applications'),
    reminders: collection('reminders'),

    async load() {
      const [a, r] = await Promise.all([
        M.sb.from('applications').select('*').order('created_at', { ascending: false }),
        M.sb.from('reminders').select('*').order('date')
      ]);
      if (a.error) throw a.error;
      if (r.error) throw r.error;
      cache.apps = a.data.map(x => fromRow('applications', x));
      cache.reminders = r.data.map(x => fromRow('reminders', x));
    },

    prefs: {
      get: () => Object.assign({ emailReminders: true, weeklySummary: true, interviewAlerts: true }, (M.auth.user() || {}).prefs),
      set: v => M.auth.updateProfile({ prefs: v })
    },

    async clearAll() {
      const r1 = await M.sb.from('reminders').delete().not('id', 'is', null);
      const r2 = await M.sb.from('applications').delete().not('id', 'is', null);
      if (r1.error || r2.error) throw (r1.error || r2.error);
      cache.apps = []; cache.reminders = [];
    }
  };
})(window.MJT);
