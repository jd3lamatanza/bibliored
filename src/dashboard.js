import './style.css'

const icons = {
  logo: '<path d="M4 5.5c2.8-1 5-.7 8 1.1v12c-3-1.8-5.2-2.1-8-1.1z"/><path d="M20 5.5c-2.8-1-5-.7-8 1.1v12c3-1.8 5.2-2.1 8-1.1z"/><path d="M8 9v4M16 9v4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19M8 7h7"/>',
  exchange: '<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',
  school: '<path d="m3 10 9-6 9 6v10H3z"/><path d="M9 20v-6h6v6M12 7v2"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4.5V20"/>',
  chart: '<path d="M4 20h16M6 17v-5M12 17V5M18 17V9"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9M10 20h4"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  up: '<path d="m5 15 5-5 3 3 6-6M15 7h4v4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
}

const icon = (name, className = '') => `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`

const nav = [
  ['grid', 'Inicio'],
  ['book', 'Catálogo'],
  ['exchange', 'Préstamos'],
  ['school', 'Escuelas'],
  ['users', 'Usuarios'],
  ['chart', 'Informes'],
]

const stats = [
  ['book', 'Libros registrados', '2.480', 'Ejemplares en catálogo', 'mint'],
  ['exchange', 'Préstamos activos', '186', 'En circulación', 'blue'],
  ['school', 'Escuelas', '24', 'Bibliotecas participantes', 'peach'],
  ['users', 'Lectores', '1.204', 'Estudiantes registrados', 'purple'],
]

export function renderDashboard(onSignOut) {
document.querySelector('#app').innerHTML = `
  <div class="app-shell">
    <aside class="sidebar" id="sidebar" aria-label="Navegación principal">
      <a class="brand" href="#inicio" aria-label="BiblioRed, inicio">
        <span class="brand-mark">${icon('logo')}</span>
        <span class="brand-name">Biblio<span>Red</span><small>BIBLIOTECAS ESCOLARES</small></span>
      </a>
      <div class="nav-label">ESPACIO DE TRABAJO</div>
      <nav class="navigation" aria-label="Módulos">
        ${nav.map(([symbol, label], index) => index === 0
          ? `<a class="nav-item active" href="#inicio" aria-current="page">${icon(symbol)}<span>${label}</span></a>`
          : `<button class="nav-item" type="button" disabled title="Disponible próximamente">${icon(symbol)}<span>${label}</span></button>`).join('')}
      </nav>
      <div class="sidebar-bottom">
        <div class="sidebar-note">
          <span class="note-icon">${icon('spark')}</span>
          <strong>Una red que conecta</strong>
          <p>Más historias, más oportunidades para aprender.</p>
        </div>
        <div class="sidebar-footer"><span class="status-dot"></span> Construyendo comunidad</div>
      </div>
    </aside>

    <div class="main-shell">
      <header class="topbar">
        <div class="topbar-left">
          <button class="menu-button icon-button" type="button" aria-label="Abrir menú" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
          <span class="breadcrumb"><span>Espacio de trabajo</span><span class="breadcrumb-divider">/</span><strong>Inicio</strong></span>
        </div>
        <div class="topbar-right">
          <span class="demo-pill"><span></span> Vista de ejemplo</span>
          <button class="icon-button notification-button" type="button" disabled aria-label="Notificaciones no disponibles">${icon('bell')}</button>
          <span class="topbar-separator"></span>
          <div class="profile"><span class="avatar">BR</span><span class="profile-text"><strong>Bienvenido/a</strong><small>Panel de ejemplo</small></span></div>
          <button class="sign-out" type="button">Cerrar sesión</button>
        </div>
      </header>

      <main id="inicio" class="content">
        <div class="welcome-row">
          <div>
            <div class="eyebrow"><span></span> TU ESPACIO DE GESTIÓN</div>
            <h1>Hola, ¡bienvenido/a! <span class="wave" aria-hidden="true">✦</span></h1>
            <p class="intro">Cada libro abre una nueva posibilidad.</p>
          </div>
          <div class="date-chip">${icon('calendar')} <span>Tu biblioteca, conectada</span></div>
        </div>

        <section class="hero" aria-labelledby="hero-title">
          <div class="hero-content">
            <div class="hero-label">${icon('spark')} <span>JUNTOS POR LA LECTURA</span></div>
            <h2 id="hero-title">Grandes historias<br>comienzan aquí.</h2>
            <p>Un espacio para conectar bibliotecas, acompañar lectores y hacer crecer nuestra comunidad.</p>
            <span class="hero-caption">Bienvenido/a a BiblioRed ${icon('arrow')}</span>
          </div>
          <div class="hero-art" aria-hidden="true">
            <span class="art-sun"></span><span class="art-star star-one">✳</span><span class="art-star star-two">✦</span>
            <div class="art-circle"></div>
            <div class="book-stack stack-one"><span></span><span></span><span></span></div>
            <div class="book-stack stack-two"><span></span><span></span><span></span></div>
            <div class="art-book"><span></span><span></span></div>
            <div class="art-plant"><span></span><span></span><span></span><i></i></div>
          </div>
        </section>

        <section class="overview" aria-labelledby="overview-title">
          <div class="section-heading">
            <div><h2 id="overview-title">Un vistazo a la red</h2><p>Un resumen de lo que sucede en tus bibliotecas.</p></div>
            <span class="example-label">DATOS DE EJEMPLO</span>
          </div>
          <div class="stats-grid">
            ${stats.map(([symbol, label, value, caption, color]) => `
              <article class="stat-card">
                <div class="stat-top"><span class="stat-icon ${color}">${icon(symbol)}</span><span class="stat-arrow">${icon('up')}</span></div>
                <p class="stat-label">${label}</p><strong class="stat-value">${value}</strong><p class="stat-caption">${caption}</p>
              </article>`).join('')}
          </div>
        </section>

        <div class="lower-grid">
          <section class="panel activity-panel" aria-labelledby="activity-title">
            <div class="panel-heading"><div><h2 id="activity-title">Actividad reciente</h2><p>Las últimas novedades de la comunidad.</p></div><span class="small-tag">EJEMPLO</span></div>
            <div class="activity-list">
              <div class="activity"><span class="activity-icon mint">${icon('exchange')}</span><div><strong>Nuevo préstamo registrado</strong><p>Escuela Primaria N.º 12 <span>·</span> Hace 2 horas</p></div><span class="activity-badge">Préstamo</span></div>
              <div class="activity"><span class="activity-icon peach">${icon('book')}</span><div><strong>Se agregó un libro al catálogo</strong><p>Escuela Primaria N.º 8 <span>·</span> Hace 4 horas</p></div><span class="activity-badge">Catálogo</span></div>
              <div class="activity"><span class="activity-icon blue">${icon('users')}</span><div><strong>Un nuevo lector se sumó</strong><p>Escuela Primaria N.º 15 <span>·</span> Ayer</p></div><span class="activity-badge">Lectores</span></div>
            </div>
          </section>
          <section class="panel inspiration-panel" aria-labelledby="inspiration-title">
            <div class="quote-icon">“</div>
            <span class="inspiration-label">PARA RECORDAR</span>
            <h2 id="inspiration-title">Cada página es una puerta a algo nuevo.</h2>
            <p>Sigamos construyendo espacios donde las historias encuentren lectores.</p>
            <div class="inspiration-bottom"><span>HECHO PARA APRENDER</span>${icon('spark')}</div>
          </section>
        </div>
        <footer class="footer"><span>© BiblioRed · Bibliotecas que conectan</span><span>Un proyecto para crecer juntos <span class="footer-heart">♥</span></span></footer>
      </main>
    </div>
  </div>
`

const menuButton = document.querySelector('.menu-button')
const sidebar = document.querySelector('.sidebar')

menuButton.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('is-open')
  menuButton.setAttribute('aria-expanded', String(isOpen))
  menuButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú')
})

sidebar.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    sidebar.classList.remove('is-open')
    menuButton.setAttribute('aria-expanded', 'false')
    menuButton.setAttribute('aria-label', 'Abrir menú')
  }
})

document.querySelector('.sign-out').addEventListener('click', onSignOut)
}
