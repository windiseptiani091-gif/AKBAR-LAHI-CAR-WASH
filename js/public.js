(() => {
  const $ = (s) => document.querySelector(s);
  $('#year').textContent = new Date().getFullYear();
  const toggle = $('.nav-toggle'), nav = $('.main-nav');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false');
  }));
  const read = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; }
    catch { return fallback; }
  };
  const services = read('alcw_services', null);
  if (services && services.length) {
    const host = $('#public-services');
    host.innerHTML = '';
    services.slice(0, 6).forEach((service, i) => {
      const article = document.createElement('article');
      article.className = `service-card${i === 1 ? ' featured' : ''}`;
      article.innerHTML = `<span class="service-number">${String(i + 1).padStart(2,'0')} / LAYANAN</span><div class="service-icon">✧</div><h3></h3><p></p><span class="service-line"></span>`;
      article.querySelector('h3').textContent = service.name;
      article.querySelector('p').textContent = service.description || 'Layanan perawatan kendaraan dari Akbar Lahi Car Wash.';
      host.append(article);
    });
  }
  const posts = read('alcw_posts', null);
  if (posts && posts.length) {
    const host = $('#public-posts'); host.innerHTML = '';
    posts.slice(0, 4).forEach(post => {
      const article = document.createElement('article'); article.className = 'update-card';
      const tag = document.createElement('span'); tag.className = 'update-tag'; tag.textContent = post.category || 'INFORMASI';
      const small = document.createElement('small'); small.textContent = 'AKBAR LAHI CAR WASH';
      const title = document.createElement('h3'); title.textContent = post.title;
      const body = document.createElement('p'); body.textContent = post.content;
      article.append(tag, small, title, body); host.append(article);
    });
  }
})();