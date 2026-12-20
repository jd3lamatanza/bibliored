import './style.css'

const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const logo = icon('<path d="M4 5.5c2.8-1 5-.7 8 1.1v12c-3-1.8-5.2-2.1-8-1.1z"/><path d="M20 5.5c-2.8-1-5-.7-8 1.1v12c3-1.8 5.2-2.1 8-1.1z"/>')
const menu = icon('<path d="M4 7h16M4 12h16M4 17h16"/>')
const home = icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>')
const education = icon('<path d="m3 10 9-6 9 6v10H3z"/><path d="M9 20v-6h6v6M12 7v2"/>')

export function renderDashboard(supabase, onSignOut) {
  const app = document.querySelector('#app')
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar" aria-label="Navegación principal">
        <a class="brand" href="#inicio"><span class="brand-mark">${logo}</span><span class="brand-name">Biblio<span>Red</span><small>BIBLIOTECAS ESCOLARES</small></span></a>
        <div class="nav-label">ESPACIO DE TRABAJO</div>
        <nav class="navigation" aria-label="Módulos">
          <a class="nav-item active" href="#inicio" data-page="inicio" aria-current="page">${home}<span>Inicio</span></a>
          <a class="nav-item" href="#sistema-educativo" data-page="sistema-educativo" hidden>${education}<span>Sistema Educativo</span></a>
        </nav>
        <div class="sidebar-bottom"><div class="sidebar-note"><strong>Una red que conecta</strong><p>Con el corazón mirando al sur.</p></div></div>
      </aside>
      <div class="main-shell">
        <header class="topbar">
          <div class="topbar-left"><button class="menu-button icon-button" type="button" aria-label="Abrir menú" aria-controls="sidebar" aria-expanded="false">${menu}</button><span class="breadcrumb"><span>Espacio de trabajo</span><span class="breadcrumb-divider">/</span><strong id="page-name">Inicio</strong></span></div>
          <div class="topbar-right"><div class="profile"><span class="avatar">BR</span><span class="profile-text"><strong>Mi espacio</strong><small id="role-label"></small></span></div><button class="sign-out" type="button">Cerrar sesión</button></div>
        </header>
        <main class="content" id="main-content"><h1>Inicio</h1></main>
      </div>
    </div>`

  const sidebar = app.querySelector('.sidebar')
  const menuButton = app.querySelector('.menu-button')
  const content = app.querySelector('#main-content')
  let isAdmin = false
  let page = 'inicio'

  function closeMenu() {
    sidebar.classList.remove('is-open')
    menuButton.setAttribute('aria-expanded', 'false')
    menuButton.setAttribute('aria-label', 'Abrir menú')
  }

  menuButton.addEventListener('click', () => {
    const open = sidebar.classList.toggle('is-open')
    menuButton.setAttribute('aria-expanded', String(open))
    menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
  })
  app.querySelector('.sign-out').addEventListener('click', onSignOut)
  app.querySelector('.navigation').addEventListener('click', (event) => {
    const link = event.target.closest('[data-page]')
    if (!link || (link.dataset.page === 'sistema-educativo' && !isAdmin)) return
    event.preventDefault()
    navigate(link.dataset.page)
    closeMenu()
  })
  app.querySelector('.brand').addEventListener('click', (event) => {
    event.preventDefault()
    navigate('inicio')
    closeMenu()
  })

  function navigate(next) {
    page = next
    app.querySelectorAll('[data-page]').forEach((link) => {
      const active = link.dataset.page === next
      link.classList.toggle('active', active)
      if (active) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
    app.querySelector('#page-name').textContent = next === 'inicio' ? 'Inicio' : 'Sistema Educativo'
    if (next === 'inicio') {
      content.innerHTML = '<h1>Inicio</h1>'
    } else {
      renderDistricts()
    }
  }

  async function renderDistricts() {
    content.innerHTML = `
      <div class="module-heading"><div><div class="eyebrow"><span></span> ADMINISTRACIÓN</div><h1>Sistema Educativo</h1><p class="module-subtitle">Organiza la estructura del sistema educativo.</p></div></div>
      <div class="module-tabs"><span class="module-tab" aria-current="page">Distritales</span></div>
      <section class="district-panel" aria-labelledby="district-title">
        <div class="district-heading"><div><h2 id="district-title">Distritales</h2><p>Administra las distritales y su estado.</p></div><button class="primary-button" id="add-district" type="button"><span aria-hidden="true">＋</span> Nueva distrital</button></div>
        <div class="district-toolbar"><label for="status-filter">Estado</label><select id="status-filter"><option value="todas">Todas</option><option value="activa">Activas</option><option value="bloqueada">Bloqueadas</option><option value="archivada">Archivadas</option></select></div>
        <p id="district-message" class="district-message" role="status" aria-live="polite"></p>
        <div id="district-list" aria-live="polite"><p class="empty-state">Cargando distritales…</p></div>
      </section>
      <dialog id="district-dialog" aria-labelledby="dialog-title">
        <form id="district-form">
          <div class="dialog-heading"><div><div class="eyebrow"><span></span> SISTEMA EDUCATIVO</div><h2 id="dialog-title">Nueva distrital</h2></div><button class="close-dialog" type="button" aria-label="Cerrar">×</button></div>
          <p class="dialog-description">Completa los datos de la distrital. Todos los campos son obligatorios.</p>
          <div class="form-grid">
            <label class="full-field">Nombre<input name="nombre" required maxlength="150" autocomplete="off"></label>
            <label>Código<input name="codigo" required maxlength="50" autocomplete="off"></label>
            <label>Número<input name="numero" type="number" required min="1" max="2147483647" step="1"></label>
            <label class="full-field">Correo electrónico<input name="email" type="email" required maxlength="254" autocomplete="off"></label>
          </div>
          <p id="district-form-message" class="district-message" role="alert"></p>
          <div class="dialog-actions"><button class="secondary-button close-dialog" type="button">Cancelar</button><button class="primary-button" type="submit">Guardar distrital</button></div>
        </form>
      </dialog>`
    const list = content.querySelector('#district-list')
    const message = content.querySelector('#district-message')
    const filter = content.querySelector('#status-filter')
    const dialog = content.querySelector('#district-dialog')
    const form = content.querySelector('#district-form')
    const formMessage = content.querySelector('#district-form-message')
    let rows = []
    let editing = null

    function showRows() {
      const visible = rows.filter((row) => filter.value === 'todas' || row.estado === filter.value)
      list.replaceChildren()
      if (!visible.length) {
        const empty = document.createElement('p')
        empty.className = 'empty-state'
        empty.textContent = rows.length ? 'No hay distritales en este estado.' : 'Todavía no hay distritales. Crea la primera para comenzar.'
        list.append(empty)
        return
      }
      const table = document.createElement('table')
      table.className = 'district-table'
      table.innerHTML = '<thead><tr><th>Nombre</th><th>Código</th><th>Número</th><th>Correo electrónico</th><th>Estado</th><th>Acciones</th></tr></thead><tbody></tbody>'
      const tbody = table.querySelector('tbody')
      for (const row of visible) {
        const tr = document.createElement('tr')
        for (const [label, value] of [['Nombre', row.nombre], ['Código', row.codigo], ['Número', String(row.numero)], ['Correo', row.email]]) {
          const td = document.createElement('td')
          td.dataset.label = label
          td.textContent = value
          tr.append(td)
        }
        const status = document.createElement('td')
        status.dataset.label = 'Estado'
        const badge = document.createElement('span')
        badge.className = `status-badge status-${row.estado}`
        badge.textContent = { activa: 'Activa', bloqueada: 'Bloqueada', archivada: 'Archivada' }[row.estado]
        status.append(badge)
        tr.append(status)
        const actions = document.createElement('td')
        actions.dataset.label = 'Acciones'
        const wrap = document.createElement('div')
        wrap.className = 'row-actions'
        const addAction = (text, action) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = text
          button.setAttribute('aria-label', `${text}: ${row.nombre}`)
          button.addEventListener('click', action)
          wrap.append(button)
        }
        addAction('Editar', () => openForm(row))
        if (row.estado !== 'activa') addAction('Reactivar', () => changeState(row, 'activa'))
        if (row.estado !== 'bloqueada') addAction('Bloquear', () => changeState(row, 'bloqueada'))
        if (row.estado !== 'archivada') addAction('Archivar', () => changeState(row, 'archivada'))
        actions.append(wrap)
        tr.append(actions)
        tbody.append(tr)
      }
      list.append(table)
    }

    async function load() {
      const { data, error } = await supabase.from('distritales').select('id,nombre,codigo,numero,email,estado').order('numero')
      if (!content.isConnected || page !== 'sistema-educativo' || !list.isConnected) return false
      if (error) {
        list.replaceChildren()
        message.classList.remove('success')
        message.textContent = 'No se pudieron cargar las distritales. Inténtalo nuevamente.'
        return false
      }
      message.textContent = ''
      rows = data
      showRows()
      return true
    }

    function openForm(row = null) {
      editing = row
      form.reset()
      formMessage.textContent = ''
      content.querySelector('#dialog-title').textContent = row ? 'Editar distrital' : 'Nueva distrital'
      if (row) for (const name of ['nombre', 'codigo', 'numero', 'email']) form.elements[name].value = row[name]
      dialog.showModal()
      form.elements.nombre.focus()
    }

    async function changeState(row, state) {
      const verbs = { activa: 'reactivar', bloqueada: 'bloquear', archivada: 'archivar' }
      if (!window.confirm(`¿Deseas ${verbs[state]} la distrital «${row.nombre}»?`)) return
      const { data, error } = await supabase.from('distritales').update({ estado: state }).eq('id', row.id).select('id').maybeSingle()
      if (error || !data) {
        message.classList.remove('success')
        message.textContent = 'No se pudo cambiar el estado. Comprueba tus permisos e inténtalo nuevamente.'
        return
      }
      if (await load()) {
        message.classList.add('success')
        message.textContent = 'Estado actualizado correctamente.'
      }
    }

    filter.addEventListener('change', showRows)
    content.querySelector('#add-district').addEventListener('click', () => openForm())
    dialog.querySelectorAll('.close-dialog').forEach((button) => button.addEventListener('click', () => dialog.close()))
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const values = {
        nombre: form.elements.nombre.value.trim(),
        codigo: form.elements.codigo.value.trim(),
        numero: Number(form.elements.numero.value),
        email: form.elements.email.value.trim(),
      }
      if (!values.nombre || !values.codigo || !Number.isInteger(values.numero) || values.numero < 1 || values.numero > 2147483647) {
        formMessage.textContent = 'Completa todos los campos correctamente.'
        return
      }
      const button = form.querySelector('[type="submit"]')
      button.disabled = true
      formMessage.textContent = ''
      try {
        const query = editing
          ? supabase.from('distritales').update(values).eq('id', editing.id)
          : supabase.from('distritales').insert(values)
        const { data, error } = await query.select('id').maybeSingle()
        if (error || !data) {
          formMessage.textContent = error?.code === '23505'
            ? 'El código, número o correo ya pertenece a otra distrital.'
            : 'No se pudo guardar la distrital. Revisa los datos y tus permisos.'
          return
        }
        dialog.close()
        if (await load()) {
          message.classList.add('success')
          message.textContent = editing ? 'Distrital actualizada correctamente.' : 'Distrital creada correctamente.'
        }
      } catch {
        formMessage.textContent = 'No se pudo guardar la distrital. Inténtalo nuevamente.'
      } finally {
        button.disabled = false
      }
    })
    await load()
  }

  supabase.rpc('bibliored_is_admin').then(({ data, error }) => {
    if (!app.contains(content)) return
    if (error) {
      content.innerHTML = '<h1>Inicio</h1><p class="district-message" role="alert">No se pudieron verificar tus permisos. Recarga la página para volver a intentar.</p>'
      return
    }
    isAdmin = data === true
    app.querySelector('#role-label').textContent = isAdmin ? 'Administración' : ''
    app.querySelector('[data-page="sistema-educativo"]').hidden = !isAdmin
  })
}
