{
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lista = document.getElementById('lista');
  const filtros = document.getElementById('filtros');
  const cuenta = document.getElementById('cuenta');
  const aviso = document.getElementById('aviso');
  const detalle = document.getElementById('detalle');
  const inicio = [...document.querySelectorAll('.inicio')];
  let datos = [];
  let filtro = 'Todos';

  const enlaceRepo = p => p.repo
    ? `<a class="repo" href="${esc(p.repo)}">Ver repositorio</a>`
    : `<span class="repo pend">Repositorio en preparación</span>`;

  const chips = p => `<ul class="tec">${(p.tecnologias || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;

  const tarjeta = p => `<article class="card">
      <div class="meta"><span class="cat">${esc(p.categoria)}</span><span class="est">${esc(p.estado)}</span></div>
      <h3>${esc(p.titulo)}</h3>
      <p><b>Problema.</b> ${esc(p.problema)}</p>
      <p><b>Solución.</b> ${esc(p.solucion)}</p>
      ${chips(p)}
      <a class="ver" href="#p-${esc(p.id)}">Ver detalle y decisiones</a>
      ${enlaceRepo(p)}
    </article>`;

  const vistaDetalle = p => `<div class="wrap">
      <a class="volver" href="#proyectos">← Volver a proyectos</a>
      <div class="meta"><span class="cat">${esc(p.categoria)}</span><span class="est">${esc(p.estado)}</span></div>
      <h1 id="det-t" tabindex="-1">${esc(p.titulo)}</h1>
      <div class="bloques">
        <div><b>Problema</b>${esc(p.problema)}</div>
        <div><b>Solución</b>${esc(p.solucion)}</div>
      </div>
      <h2>Tecnologías</h2>
      ${chips(p)}
      <h2>Decisiones que tomé</h2>
      ${(p.decisiones || []).length
        ? `<ul class="decis">${p.decisiones.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`
        : '<p>[POR COMPLETAR]</p>'}
      <h2>Código</h2>
      <p>${enlaceRepo(p)}</p>
    </div>`;

  const pintarFiltros = () => {
    const cats = ['Todos', ...new Set(datos.map(p => p.categoria))];
    filtros.innerHTML = cats.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === filtro}">${esc(c)}</button>`).join('');
  };

  const pintar = () => {
    const vista = filtro === 'Todos' ? datos : datos.filter(p => p.categoria === filtro);
    lista.innerHTML = vista.map(tarjeta).join('');
    cuenta.textContent = `${vista.length} de ${datos.length} proyectos`;
  };

  const ruta = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const p = h.startsWith('p-') ? datos.find(x => x.id === h.slice(2)) : null;
    if (p) {
      detalle.innerHTML = vistaDetalle(p);
      detalle.hidden = false;
      inicio.forEach(el => { el.hidden = true; });
      document.title = `${p.titulo} | Portafolio Nicolás López`;
      scrollTo(0, 0);
      document.getElementById('det-t').focus({ preventScroll: true });
      return;
    }
    const estabaEnDetalle = !detalle.hidden;
    detalle.hidden = true;
    detalle.innerHTML = '';
    inicio.forEach(el => { el.hidden = false; });
    document.title = 'Portafolio Nicolás López';
    if (estabaEnDetalle) {
      const destino = h && document.getElementById(h);
      if (destino) destino.scrollIntoView(); else scrollTo(0, 0);
    }
  };

  filtros.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    filtro = b.dataset.c;
    try { localStorage.setItem('filtro', filtro); } catch (_) {}
    pintarFiltros();
    pintar();
  });

  addEventListener('hashchange', ruta);

  addEventListener('claude:export', e => e.detail.setRows('#lista', datos.map(p => ({
    Proyecto: p.titulo,
    Categoría: p.categoria,
    Estado: p.estado,
    Problema: p.problema,
    Solución: p.solucion,
    Tecnologías: (p.tecnologias || []).join(', '),
    Decisiones: (p.decisiones || []).join(' | '),
    Repositorio: p.repo || 'En preparación'
  }))));

  fetch('data/proyectos.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => {
      datos = j.proyectos || [];
      try {
        const f = localStorage.getItem('filtro');
        if (f && (f === 'Todos' || datos.some(p => p.categoria === f))) filtro = f;
      } catch (_) {}
      pintarFiltros();
      pintar();
      ruta();
    })
    .catch(() => { aviso.hidden = false; });
}
