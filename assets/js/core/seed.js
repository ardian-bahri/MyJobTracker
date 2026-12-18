/* Sample data, inserted on demand from the Profile page */
window.MJT = window.MJT || {};
(function (M) {
  const { util: u } = M;
  const A = (company, position, location, type, salary, status, applied, extra) =>
    Object.assign({ company, position, location, type, salary, status, appliedDate: u.addDays(applied), deadline: '', interviewDate: '', source: 'LinkedIn', url: '', contact: '', notes: '' }, extra || {});

  M.seed = {
    async insertSample() {
      const apps = [
        A('Google', 'Frontend Engineer', 'Jakarta (Hybrid)', 'Full-time', 25000000, 'interview', -12, { interviewDate: u.addDays(3), contact: 'Sarah (Recruiter)', notes: 'Siapkan materi system design & JavaScript.', url: 'https://careers.google.com' }),
        A('Tokopedia', 'UI/UX Designer', 'Jakarta', 'Full-time', 18000000, 'applied', -6, { source: 'Glints', deadline: u.addDays(10) }),
        A('Gojek', 'Web Developer', 'Remote', 'Contract', 20000000, 'offer', -25, { source: 'Referral', notes: 'Offer diterima, tunggu kontrak.' }),
        A('Traveloka', 'Product Designer', 'Jakarta', 'Full-time', 22000000, 'wishlist', -1, { deadline: u.addDays(7), source: 'Company Site' }),
        A('Shopee', 'Fullstack Developer', 'Jakarta', 'Full-time', 24000000, 'rejected', -30, { source: 'JobStreet' }),
        A('Bukalapak', 'React Developer', 'Remote', 'Full-time', 19000000, 'applied', -9),
        A('Ruangguru', 'Frontend Intern', 'Jakarta', 'Internship', 5000000, 'interview', -15, { interviewDate: u.addDays(6), source: 'Glints' }),
        A('Dana', 'UI Engineer', 'Jakarta', 'Full-time', 23000000, 'applied', -20)
      ];
      let r = await M.store.apps.addMany(apps);
      if (r.error) throw r.error;
      r = await M.store.reminders.addMany([
        { title: 'Follow up Tokopedia', date: u.addDays(2), appId: apps[1].id },
        { title: 'Kirim thank-you email ke Google', date: u.addDays(1), appId: apps[0].id },
        { title: 'Update portfolio', date: u.addDays(5), appId: '' }
      ]);
      if (r.error) throw r.error;
    }
  };
})(window.MJT);
