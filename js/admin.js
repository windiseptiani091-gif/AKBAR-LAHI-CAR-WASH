(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const KEY = { vehicles: 'alwc_vehicles', transactions: 'alwc_transactions', services: 'alwc_services', posts: 'alwc_posts', auth: 'alwc_demo_auth' };
  const defaults = {
    services: [
      { id: 's1', name: 'Cuci Mobil', price: 35000, description: 'Pencucian kendaraan roda empat.' },
      { id: 's2', name: 'Cuci Motor', price: 15000, description: 'Pencucian kendaraan roda dua.' },
      { id: 's3', name: 'Layanan Tambahan', price: 10000, description: 'Layanan tambahan sesuai ketersediaan.' }
    ],
    posts: [
      { id: 'p1', title: 'Selamat datang di Akbar Lahi Car Wash', category: 'Informasi', content: 'Temukan informasi layanan dan pembaruan dari usaha kami melalui halaman ini.', createdAt: new Date().toISOString() },
      { id: 'p2', title: 'Pencatatan layanan lebih tertata', category: 'Pengembangan', content: 'Sistem informasi dikembangkan untuk membantu pengelolaan data kendaraan dan transaksi.', createdAt: new Date().toISOString() }
    ]
  };
  function load(key, fallback) {
    try { const data = JSON.parse(localStorage.getItem(key)); return Array.isArray(data) ? data : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { toast('Penyimpanan browser tidak tersedia.'); return false; } }
  let services = load(KEY.services, defaults.services), posts = load(KEY.posts, defaults.posts);
  let vehicles = load(KEY.vehicles, []), transactions = load(KEY.transactions, []);
  if (!localStorage.getItem(KEY.services)) save(KEY.services, services);
  if (!localStorage.getItem(KEY.posts)) save(KEY.posts, posts);
  let toastTimer;
  function toast(message) { const el = $('#toast'); if (!el) return; el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);
  const dateTime = value => value ? new Date(value).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  const localInputTime = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
  const today = () => new Date().toLocaleDateString('en-CA');
  const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function persist() { save(KEY.vehicles, vehicles); save(KEY.transactions, transactions); save(KEY.services, services); save(KEY.posts, posts); }
  function showDashboard() { $('#login-screen').classList.add('hidden'); $('#dashboard').classList.remove('hidden'); renderAll(); }
  function showLogin() { $('#dashboard').classList.add('hidden'); $('#login-screen').classList.remove('hidden'); }
  $('#login-form').addEventListener('submit', e => {
    e.preventDefault();
    const username = $('#username').value.trim(), password = $('#password').value;
    if (username === 'admin' && password === 'admin123') {
      // Demonstration-only client-side gate. Not production authentication.
      sessionStorage.setItem(KEY.auth, '1'); $('#login-error').textContent = ''; showDashboard();
    } else $('#login-error').textContent = 'Nama pengguna atau kata sandi tidak sesuai.';
  });
  $('#logout-btn').addEventListener('click', () => { sessionStorage.removeItem(KEY.auth); showLogin(); });
  if (sessionStorage.getItem(KEY.auth) === '1') showDashboard();
  $('#admin-year').textContent = new Date().getFullYear();

  function navigate(view) {
    $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
    $$('.side-link').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    const names = { overview:'Ringkasan', vehicles:'Kendaraan', transactions:'Transaksi', services:'Jenis Layanan', posts:'Informasi / Blog' };
    $('#page-title').textContent = names[view] || 'Dashboard';
    if (view === 'overview') renderOverview();
  }
  $$('.side-link').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.go)));

  function renderAll() { renderOverview(); renderVehicles(); renderTransactions(); renderServices(); renderPosts(); fillServiceOptions(); }
  function renderOverview() {
    const todayTransactions = transactions.filter(t => (t.date || '').slice(0,10) === today());
    $('#metric-vehicles').textContent = vehicles.length;
    $('#metric-active').textContent = vehicles.filter(v => v.status !== 'Selesai').length;
    $('#metric-transactions').textContent = todayTransactions.length;
    $('#metric-revenue').textContent = money(todayTransactions.reduce((a,t) => a + Number(t.amount || 0), 0));
    const body = $('#recent-vehicles'); body.innerHTML = '';
    vehicles.slice().sort((a,b) => new Date(b.entry) - new Date(a.entry)).slice(0,5).forEach(v => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${escapeHTML(v.plate)}</strong></td><td>${escapeHTML(v.type)}</td><td>${escapeHTML(v.service)}</td><td>${dateTime(v.entry)}</td><td><span class="status ${v.status === 'Selesai' ? 'done' : ''}">${escapeHTML(v.status)}</span></td>`;
      body.append(tr);
    });
    $('#recent-empty').classList.toggle('hidden', vehicles.length > 0);
  }
  function renderVehicles() {
    const body = $('#vehicle-table'); body.innerHTML = '';
    vehicles.slice().sort((a,b) => new Date(b.entry) - new Date(a.entry)).forEach(v => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${escapeHTML(v.plate)}</strong></td><td>${escapeHTML(v.customer || '—')}</td><td>${escapeHTML(v.type)}</td><td>${escapeHTML(v.service)}</td><td>${dateTime(v.entry)}</td><td>${dateTime(v.exit)}</td><td><span class="status ${v.status === 'Selesai' ? 'done' : ''}">${escapeHTML(v.status)}</span></td><td>${v.status !== 'Selesai' ? `<button class="action-btn" data-exit="${v.id}">Catat Keluar</button>` : ''}<button class="action-btn" data-edit-vehicle="${v.id}">Edit</button><button class="action-btn danger" data-delete-vehicle="${v.id}">Hapus</button></td>`;
      body.append(tr);
    });
    $('#vehicle-empty').classList.toggle('hidden', vehicles.length > 0);
    $$('[data-exit]').forEach(b => b.addEventListener('click', () => openExit(b.dataset.exit)));
    $$('[data-edit-vehicle]').forEach(b => b.addEventListener('click', () => editVehicle(b.dataset.editVehicle)));
    $$('[data-delete-vehicle]').forEach(b => b.addEventListener('click', () => deleteVehicle(b.dataset.deleteVehicle)));
    renderOverview();
  }
  function fillServiceOptions() {
    const options = services.map(s => `<option value="${escapeHTML(s.name)}">${escapeHTML(s.name)}</option>`).join('');
    $('#vehicle-service').innerHTML = options || '<option value="">Belum ada layanan</option>';
    $('#transaction-service').innerHTML = options || '<option value="">Belum ada layanan</option>';
  }
  function openVehicle(v = null) {
    fillServiceOptions(); $('#vehicle-form').reset(); $('#vehicle-id').value = v?.id || '';
    $('#vehicle-dialog-title').textContent = v ? 'Edit Kendaraan' : 'Catat Kendaraan';
    $('#vehicle-plate').value = v?.plate || ''; $('#vehicle-customer').value = v?.customer || '';
    $('#vehicle-type').value = v?.type || 'Mobil'; $('#vehicle-service').value = v?.service || services[0]?.name || '';
    $('#vehicle-entry').value = v?.entry ? localDateTime(v.entry) : localInputTime();
    $('#vehicle-status').value = v?.status || 'Proses'; $('#vehicle-dialog').showModal();
  }
  function localDateTime(value) { const d = new Date(value); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,16); }
  $('#add-vehicle-btn').addEventListener('click', () => openVehicle());
  function editVehicle(id) { const v = vehicles.find(x => x.id === id); if (v) openVehicle(v); }
  $('#vehicle-form').addEventListener('submit', e => {
    e.preventDefault();
    const id = $('#vehicle-id').value || crypto.randomUUID();
    const old = vehicles.find(v => v.id === id);
    const entry = new Date($('#vehicle-entry').value).toISOString();
    const status = $('#vehicle-status').value;
    const item = { id, plate: $('#vehicle-plate').value.trim().toUpperCase(), customer: $('#vehicle-customer').value.trim(), type: $('#vehicle-type').value, service: $('#vehicle-service').value, entry, status, exit: old?.exit || null };
    if (status === 'Selesai' && !item.exit) item.exit = new Date().toISOString();
    vehicles = old ? vehicles.map(v => v.id === id ? item : v) : [item, ...vehicles];
    persist(); $('#vehicle-dialog').close(); renderAll(); toast('Data kendaraan berhasil disimpan.');
  });
  function openExit(id) {
    const v = vehicles.find(x => x.id === id); if (!v) return;
    $('#exit-vehicle-id').value = id; $('#exit-description').textContent = `${v.plate} · ${v.type} · ${v.service}`;
    const service = services.find(s => s.name === v.service);
    $('#exit-time').value = localInputTime(); $('#exit-amount').value = service?.price || '';
    $('#exit-payment').value = 'Tunai'; $('#exit-dialog').showModal();
  }
  $('#exit-form').addEventListener('submit', e => {
    e.preventDefault();
    const id = $('#exit-vehicle-id').value, v = vehicles.find(x => x.id === id);
    if (!v) return;
    const exit = new Date($('#exit-time').value).toISOString(), amount = Number($('#exit-amount').value);
    v.status = 'Selesai'; v.exit = exit;
    transactions.unshift({ id: crypto.randomUUID(), vehicleId: id, plate: v.plate, service: v.service, method: $('#exit-payment').value, amount, date: exit });
    persist(); $('#exit-dialog').close(); renderAll(); toast('Kendaraan keluar dan transaksi berhasil dicatat.');
  });
  function deleteVehicle(id) {
    if (!confirm('Hapus data kendaraan ini?')) return;
    vehicles = vehicles.filter(v => v.id !== id); persist(); renderAll(); toast('Data kendaraan dihapus.');
  }
  function renderTransactions() {
    const body = $('#transaction-table'); body.innerHTML = '';
    transactions.slice().sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(t => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${dateTime(t.date)}</td><td><strong>${escapeHTML(t.plate)}</strong></td><td>${escapeHTML(t.service)}</td><td>${escapeHTML(t.method)}</td><td><strong>${money(t.amount)}</strong></td><td><button class="action-btn danger" data-delete-transaction="${t.id}">Hapus</button></td>`;
      body.append(tr);
    });
    $('#transaction-empty').classList.toggle('hidden', transactions.length > 0);
    $$('[data-delete-transaction]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus transaksi ini?')) return;
      transactions = transactions.filter(t => t.id !== b.dataset.deleteTransaction); persist(); renderAll(); toast('Transaksi dihapus.');
    }));
  }
  $('#add-transaction-btn').addEventListener('click', () => {
    fillServiceOptions(); $('#transaction-form').reset(); $('#transaction-date').value = localInputTime(); $('#transaction-dialog').showModal();
  });
  $('#transaction-form').addEventListener('submit', e => {
    e.preventDefault();
    transactions.unshift({ id: crypto.randomUUID(), plate: $('#transaction-plate').value.trim().toUpperCase(), service: $('#transaction-service').value, method: $('#transaction-method').value, amount: Number($('#transaction-amount').value), date: new Date($('#transaction-date').value).toISOString() });
    persist(); $('#transaction-dialog').close(); renderAll(); toast('Transaksi berhasil disimpan.');
  });
  function renderServices() {
    const host = $('#service-list'); host.innerHTML = '';
    services.forEach(s => {
      const card = document.createElement('article'); card.className = 'admin-service-card';
      card.innerHTML = `<span class="eyebrow">LAYANAN</span><h3>${escapeHTML(s.name)}</h3><p>${escapeHTML(s.description || 'Tidak ada deskripsi.')}</p><strong>${money(s.price)}</strong><button class="action-btn" data-edit-service="${s.id}">Edit</button><button class="action-btn danger" data-delete-service="${s.id}">Hapus</button>`;
      host.append(card);
    });
    if (!services.length) host.innerHTML = '<div class="empty-state">Belum ada jenis layanan. Tambahkan layanan baru.</div>';
    $$('[data-edit-service]').forEach(b => b.addEventListener('click', () => {
      const s = services.find(x => x.id === b.dataset.editService); if (!s) return;
      $('#service-id').value=s.id; $('#service-name').value=s.name; $('#service-price').value=s.price; $('#service-description').value=s.description || ''; $('#service-dialog-title').textContent='Edit Layanan'; $('#service-dialog').showModal();
    }));
    $$('[data-delete-service]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus jenis layanan ini?')) return;
      services = services.filter(s => s.id !== b.dataset.deleteService); persist(); renderAll(); toast('Layanan dihapus.');
    }));
  }
  $('#add-service-btn').addEventListener('click', () => { $('#service-form').reset(); $('#service-id').value=''; $('#service-dialog-title').textContent='Tambah Layanan'; $('#service-dialog').showModal(); });
  $('#service-form').addEventListener('submit', e => {
    e.preventDefault();
    const id=$('#service-id').value || crypto.randomUUID(), old=services.find(s=>s.id===id);
    const item={id,name:$('#service-name').value.trim(),price:Number($('#service-price').value),description:$('#service-description').value.trim()};
    services=old?services.map(s=>s.id===id?item:s):[...services,item]; persist(); $('#service-dialog').close(); renderAll(); toast('Layanan berhasil disimpan.');
  });
  function renderPosts() {
    const host=$('#post-list'); host.innerHTML='';
    posts.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).forEach(p=>{
      const card=document.createElement('article'); card.className='admin-post-card';
      const content=document.createElement('div'); const category=document.createElement('small'); category.textContent=p.category.toUpperCase();
      const title=document.createElement('h3'); title.textContent=p.title; const body=document.createElement('p'); body.textContent=p.content;
      content.append(category,title,body);
      const actions=document.createElement('div'); actions.innerHTML=`<button class="action-btn" data-edit-post="${p.id}">Edit</button><button class="action-btn danger" data-delete-post="${p.id}">Hapus</button>`;
      card.append(content,actions); host.append(card);
    });
    if(!posts.length) host.innerHTML='<div class="empty-state">Belum ada informasi yang dipublikasikan.</div>';
    $$('[data-edit-post]').forEach(b=>b.addEventListener('click',()=>{
      const p=posts.find(x=>x.id===b.dataset.editPost); if(!p)return;
      $('#post-id').value=p.id;$('#post-title').value=p.title;$('#post-category').value=p.category;$('#post-content').value=p.content;$('#post-dialog-title').textContent='Edit Informasi';$('#post-dialog').showModal();
    }));
    $$('[data-delete-post]').forEach(b=>b.addEventListener('click',()=>{
      if(!confirm('Hapus informasi ini?'))return;
      posts=posts.filter(p=>p.id!==b.dataset.deletePost);persist();renderAll();toast('Informasi dihapus.');
    }));
  }
  $('#add-post-btn').addEventListener('click',()=>{$('#post-form').reset();$('#post-id').value='';$('#post-dialog-title').textContent='Tulis Informasi';$('#post-dialog').showModal();});
  $('#post-form').addEventListener('submit',e=>{
    e.preventDefault();const id=$('#post-id').value||crypto.randomUUID(),old=posts.find(p=>p.id===id);
    const item={id,title:$('#post-title').value.trim(),category:$('#post-category').value,content:$('#post-content').value.trim(),createdAt:old?.createdAt||new Date().toISOString()};
    posts=old?posts.map(p=>p.id===id?item:p):[item,...posts];persist();$('#post-dialog').close();renderAll();toast('Informasi berhasil dipublikasikan.');
  });
  $$('[data-close]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.close).close()));
})();