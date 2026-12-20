import './style.css'

const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const logo = icon('<path d="M4 5.5c2.8-1 5-.7 8 1.1v12c-3-1.8-5.2-2.1-8-1.1z"/><path d="M20 5.5c-2.8-1-5-.7-8 1.1v12c3-1.8 5.2-2.1 8-1.1z"/>')
const menu = icon('<path d="M4 7h16M4 12h16M4 17h16"/>')
const home = icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>')
const education = icon('<path d="m3 10 9-6 9 6v10H3z"/><path d="M9 20v-6h6v6M12 7v2"/>')
const more = icon('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>')
const actionIcons = {
  Editar: icon('<path d="m4 20 4-.8L19 8.2 15.8 5 4.8 16z"/><path d="m14.5 6.3 3.2 3.2"/>'),
  Reactivar: icon('<path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 1-2-5"/>'),
  Bloquear: icon('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/>'),
  Archivar: icon('<path d="M4 8h16v12H4zM3 4h18v4H3zM10 12h4"/>'),
}
const pageSize = 10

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

  const shell = app.querySelector('.app-shell')
  shell.addEventListener('click', (event) => {
    shell.querySelectorAll('.row-actions[open]').forEach((details) => {
      if (!details.contains(event.target)) details.open = false
    })
  })
  shell.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    const details = event.target.closest('.row-actions[open]')
    if (details) {
      details.open = false
      details.querySelector('summary').focus()
      event.preventDefault()
    }
  })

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
      renderSystem('regiones')
    }
  }

  async function renderSystem(kind) {
    const regionView = kind === 'regiones'
    const areaView = kind === 'areas'
    const singular = regionView ? 'región' : areaView ? 'área' : 'distrital'
    const plural = regionView ? 'regiones' : areaView ? 'áreas' : 'distritales'
    const title = regionView ? 'Regiones' : areaView ? 'Áreas' : 'Distritales'
    const article = areaView ? 'el' : 'la'
    const parentKind = areaView ? 'distritales' : 'regiones'
    const parentField = areaView ? 'distrital_id' : 'region_id'
    const parentName = areaView ? 'distrital' : 'región'
    const parentTitle = areaView ? 'Distrital' : 'Región'
    content.innerHTML = `
      <div class="module-heading"><div><div class="eyebrow"><span></span> ADMINISTRACIÓN</div><h1>Sistema Educativo</h1><p class="module-subtitle">Organiza la estructura del sistema educativo.</p></div></div>
      <nav class="module-tabs" aria-label="Sistema Educativo"><button class="module-tab ${regionView ? 'active' : ''}" type="button" data-section="regiones" ${regionView ? 'aria-current="page"' : ''}>Regiones</button><button class="module-tab ${kind === 'distritales' ? 'active' : ''}" type="button" data-section="distritales" ${kind === 'distritales' ? 'aria-current="page"' : ''}>Distritales</button><button class="module-tab ${areaView ? 'active' : ''}" type="button" data-section="areas" ${areaView ? 'aria-current="page"' : ''}>Áreas</button></nav>
      <section class="district-panel" aria-labelledby="district-title">
        <div class="district-heading"><div><h2 id="district-title">${title}</h2><p>Administra las ${plural} y su estado.</p></div><button class="primary-button" id="add-district" type="button" disabled><span aria-hidden="true">＋</span> Nueva ${singular}</button></div>
        <div class="district-toolbar">
          <label for="search-field">Buscar por</label><select id="search-field"><option value="nombre">Nombre</option><option value="codigo">Código</option><option value="numero">Número</option>${areaView ? '' : '<option value="email">Correo</option>'}</select>
          <label class="sr-only" for="search-filter">Buscar ${plural}</label><input id="search-filter" type="search" placeholder="Escribe para buscar" autocomplete="off">
          <label for="status-filter">Estado</label><select id="status-filter"><option value="todas">Todas</option><option value="activa">Activas</option><option value="bloqueada">Bloqueadas</option><option value="archivada">Archivadas</option></select>
        </div>
        <p id="district-message" class="district-message" role="status" aria-live="polite"></p>
        <div id="district-list" aria-live="polite"><p class="empty-state">Cargando ${plural}…</p></div>
        <nav class="pagination" aria-label="Paginación de ${plural}" hidden><span id="page-info" aria-live="polite"></span><div><button class="secondary-button" id="previous-page" type="button">Anterior</button><button class="secondary-button" id="next-page" type="button">Siguiente</button></div></nav>
      </section>
      <dialog id="district-dialog" aria-labelledby="dialog-title">
        <form id="district-form">
          <div class="dialog-heading"><div><div class="eyebrow"><span></span> SISTEMA EDUCATIVO</div><h2 id="dialog-title">Nueva ${singular}</h2></div><button class="close-dialog" type="button" aria-label="Cerrar">×</button></div>
          <p class="dialog-description">Completa los datos ${areaView ? 'del' : 'de la'} ${singular}. Todos los campos son obligatorios.</p>
          <div class="form-grid">
            ${regionView ? '' : `<div class="full-field"><label for="parent-id">${parentTitle}</label><select id="parent-id" name="${parentField}" required></select></div>`}
            <label class="full-field">Nombre<input name="nombre" required maxlength="150" autocomplete="off"></label>
            <label>Código<input name="codigo" required maxlength="50" autocomplete="off"></label>
            <label>Número<input name="numero" type="number" required min="1" max="2147483647" step="1"></label>
            ${areaView ? '' : '<label class="full-field">Correo electrónico<input name="email" type="email" required maxlength="254" autocomplete="off"></label>'}
          </div>
          <p id="district-form-message" class="district-message" role="alert"></p>
          <div class="dialog-actions"><button class="secondary-button close-dialog" type="button">Cancelar</button><button class="primary-button" type="submit">Guardar ${singular}</button></div>
        </form>
      </dialog>`
    const list = content.querySelector('#district-list')
    const message = content.querySelector('#district-message')
    const filter = content.querySelector('#status-filter')
    const searchField = content.querySelector('#search-field')
    const search = content.querySelector('#search-filter')
    const pagination = content.querySelector('.pagination')
    const pageInfo = content.querySelector('#page-info')
    const previousPage = content.querySelector('#previous-page')
    const nextPage = content.querySelector('#next-page')
    const dialog = content.querySelector('#district-dialog')
    const form = content.querySelector('#district-form')
    const formMessage = content.querySelector('#district-form-message')
    const addButton = content.querySelector('#add-district')
    let rows = []
    let parents = []
    let editing = null
    let currentPage = 0
    let total = 0
    let requestId = 0
    let searchTimer

    function showRows() {
      list.replaceChildren()
      pagination.hidden = !total
      if (!rows.length) {
        const empty = document.createElement('p')
        empty.className = 'empty-state'
        empty.textContent = filter.value !== 'todas' || search.value.trim()
          ? `No hay ${plural} que coincidan con los filtros.`
          : `Todavía no hay ${plural}. Crea la primera para comenzar.`
        list.append(empty)
        return
      }
      const start = currentPage * pageSize + 1
      pageInfo.textContent = `${start}–${start + rows.length - 1} de ${total}`
      previousPage.disabled = currentPage === 0
      nextPage.disabled = start + rows.length - 1 >= total
      const table = document.createElement('table')
      table.className = 'district-table'
      table.innerHTML = `<thead><tr>${regionView ? '' : `<th>${parentTitle}</th>`}<th>Nombre</th><th>Código</th><th>Número</th>${areaView ? '' : '<th>Correo electrónico</th>'}<th>Estado</th><th>Acciones</th></tr></thead><tbody></tbody>`
      const tbody = table.querySelector('tbody')
      for (const row of rows) {
        const tr = document.createElement('tr')
        const fields = [['Nombre', row.nombre], ['Código', row.codigo], ['Número', String(row.numero)]]
        if (!areaView) fields.push(['Correo', row.email])
        if (!regionView) fields.unshift([parentTitle, parents.find((parent) => parent.id === row[parentField])?.nombre ?? `${parentTitle} no disponible`])
        for (const [label, value] of fields) {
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
        const wrap = document.createElement('details')
        wrap.className = 'row-actions'
        const trigger = document.createElement('summary')
        trigger.setAttribute('aria-label', `Acciones: ${row.nombre}`)
        trigger.innerHTML = more
        const actionList = document.createElement('div')
        actionList.className = 'action-list'
        wrap.append(trigger, actionList)
        const addAction = (text, action) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.innerHTML = `${actionIcons[text]}<span>${text}</span>`
          button.setAttribute('aria-label', `${text}: ${row.nombre}`)
          button.addEventListener('click', () => {
            wrap.open = false
            action()
          })
          actionList.append(button)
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
      const currentRequest = ++requestId
      pagination.hidden = true
      list.innerHTML = `<p class="empty-state">Cargando ${plural}…</p>`
      message.textContent = ''
      const term = search.value.trim()
      if (term && searchField.value === 'numero' && (!/^\d+$/.test(term) || Number(term) < 1 || Number(term) > 2147483647)) {
        list.replaceChildren()
        message.classList.remove('success')
        message.textContent = 'Para buscar por número, introduce un número entero válido.'
        return false
      }
      let query = supabase.from(kind).select(`id,nombre,codigo,numero,estado${areaView ? '' : ',email'}${regionView ? '' : `,${parentField}`}`, { count: 'exact' }).order('numero')
      if (filter.value !== 'todas') query = query.eq('estado', filter.value)
      if (term) {
        query = searchField.value === 'numero'
          ? query.eq('numero', Number(term))
          : query.ilike(searchField.value, `%${term.replace(/[\\%_*]/g, '\\$&')}%`)
      }
      const results = await Promise.all([
        query.range(currentPage * pageSize, (currentPage + 1) * pageSize - 1),
        ...(regionView ? [] : [loadParents()]),
      ])
      if (currentRequest !== requestId || !content.isConnected || page !== 'sistema-educativo' || !list.isConnected) return false
      if (results.some(({ error }) => error)) {
        list.replaceChildren()
        message.classList.remove('success')
        message.textContent = `No se pudieron cargar las ${plural}. Inténtalo nuevamente.`
        return false
      }
      total = results[0].count
      if (currentPage > 0 && currentPage * pageSize >= total) {
        currentPage = Math.max(0, Math.ceil(total / pageSize) - 1)
        return load()
      }
      message.textContent = ''
      rows = results[0].data
      parents = regionView ? [] : results[1].data
      addButton.disabled = !regionView && !parents.some((parent) => parent.estado === 'activa')
      if (addButton.disabled) message.textContent = `Crea o reactiva una ${parentName} para poder agregar ${plural}.`
      showRows()
      return true
    }

    async function loadParents() {
      const data = []
      const batchSize = 500
      for (let offset = 0; ; offset += batchSize) {
        const result = await supabase.from(parentKind).select('id,nombre,estado').order('numero').range(offset, offset + batchSize - 1)
        if (result.error) return result
        data.push(...result.data)
        if (result.data.length < batchSize) return { data, error: null }
      }
    }

    function openForm(row = null) {
      editing = row
      form.reset()
      formMessage.textContent = ''
      content.querySelector('#dialog-title').textContent = row ? `Editar ${singular}` : `Nueva ${singular}`
      if (!regionView) {
        const select = form.elements[parentField]
        select.replaceChildren(new Option(`Selecciona una ${parentName}`, ''))
        for (const parent of parents) {
          if (parent.estado === 'activa' || parent.id === row?.[parentField]) {
            select.add(new Option(`${parent.nombre}${parent.estado !== 'activa' ? ` (${parent.estado})` : ''}`, parent.id))
          }
        }
        if (row) select.value = row[parentField]
      }
      if (row) for (const name of ['nombre', 'codigo', 'numero', ...(areaView ? [] : ['email'])]) form.elements[name].value = row[name]
      dialog.showModal()
      form.elements.nombre.focus()
    }

    async function changeState(row, state) {
      const verbs = { activa: 'reactivar', bloqueada: 'bloquear', archivada: 'archivar' }
      if (!window.confirm(`¿Deseas ${verbs[state]} ${article} ${singular} «${row.nombre}»?`)) return
      const { data, error } = await supabase.from(kind).update({ estado: state }).eq('id', row.id).select('id').maybeSingle()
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

    function refreshFilters() {
      clearTimeout(searchTimer)
      currentPage = 0
      load()
    }
    filter.addEventListener('change', refreshFilters)
    searchField.addEventListener('change', refreshFilters)
    search.addEventListener('input', () => {
      requestId += 1
      clearTimeout(searchTimer)
      searchTimer = setTimeout(refreshFilters, 300)
    })
    previousPage.addEventListener('click', () => { currentPage -= 1; load() })
    nextPage.addEventListener('click', () => { currentPage += 1; load() })
    content.querySelectorAll('[data-section]').forEach((tab) => tab.addEventListener('click', () => renderSystem(tab.dataset.section)))
    addButton.addEventListener('click', () => openForm())
    dialog.querySelectorAll('.close-dialog').forEach((button) => button.addEventListener('click', () => dialog.close()))
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const values = {
        nombre: form.elements.nombre.value.trim(),
        codigo: form.elements.codigo.value.trim(),
        numero: Number(form.elements.numero.value),
      }
      if (!areaView) values.email = form.elements.email.value.trim()
      if (!regionView) values[parentField] = form.elements[parentField].value
      if (!values.nombre || !values.codigo || (!regionView && !values[parentField]) || !Number.isInteger(values.numero) || values.numero < 1 || values.numero > 2147483647) {
        formMessage.textContent = 'Completa todos los campos correctamente.'
        return
      }
      const button = form.querySelector('[type="submit"]')
      button.disabled = true
      formMessage.textContent = ''
      try {
        const query = editing
          ? supabase.from(kind).update(values).eq('id', editing.id)
          : supabase.from(kind).insert(values)
        const { data, error } = await query.select('id').maybeSingle()
        if (error || !data) {
          formMessage.textContent = error?.code === '23505'
            ? `El código${areaView ? ' o número' : ', número o correo'} ya pertenece a otra ${singular}.`
            : !regionView && error?.code === '23514'
              ? `La ${parentName} seleccionada debe estar activa. Actualiza la lista e inténtalo nuevamente.`
              : `No se pudo guardar ${article} ${singular}. Revisa los datos y tus permisos.`
          return
        }
        dialog.close()
        if (await load()) {
          message.classList.add('success')
          message.textContent = `${regionView ? 'Región' : areaView ? 'Área' : 'Distrital'} ${editing ? 'actualizada' : 'creada'} correctamente.`
        }
      } catch {
        formMessage.textContent = `No se pudo guardar ${article} ${singular}. Inténtalo nuevamente.`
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
