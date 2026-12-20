import { createClient } from '@supabase/supabase-js'
import { renderDashboard } from './dashboard.js'
import './login.css'

const app = document.querySelector('#app')
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
let recovering = new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery'

if (!supabaseUrl || !publishableKey) {
  app.innerHTML = '<main class="config-error"><h1>BiblioRed</h1><p>No se pudo cargar la configuración de acceso. Contacta al administrador.</p></main>'
} else {
  const supabase = createClient(supabaseUrl, publishableKey)

  function showMessage(message, type = 'error') {
    const element = document.querySelector('#form-message')
    element.textContent = message
    element.className = `form-message ${type}`
    element.hidden = false
  }

  function renderAuth(mode = 'login') {
    const title = mode === 'login' ? 'Te damos la bienvenida' : mode === 'recovery' ? 'Recuperar acceso' : 'Crea una nueva contraseña'
    const description = mode === 'login'
      ? 'Ingresa tus datos para acceder a tu espacio de trabajo.'
      : mode === 'recovery'
        ? 'Te enviaremos un enlace al correo asociado a tu cuenta.'
        : 'Elige una contraseña segura para tu cuenta.'
    app.innerHTML = `
      <div class="landing">
        <header class="landing-header">
          <a class="landing-brand" href="${import.meta.env.BASE_URL}" aria-label="BiblioRed inicio">
            <span class="landing-logo" aria-hidden="true">⌁</span>
            <span>Biblio<span>Red</span><small>BIBLIOTECAS ESCOLARES</small></span>
          </a>
          <span class="landing-header-label">UNA RED PARA APRENDER JUNTOS</span>
          <a class="landing-header-link" href="#acceso">Ingresar <span aria-hidden="true">↗</span></a>
        </header>
        <main class="landing-main">
          <section class="landing-copy" aria-labelledby="landing-title">
            <div class="landing-eyebrow"><span></span> BIBLIOTECAS QUE CONECTAN</div>
            <h1 id="landing-title">Una comunidad,<br>incontables <em>historias.</em></h1>
            <p>BiblioRed conecta las bibliotecas escolares en un mismo lugar para que cada libro llegue más lejos.</p>
            <div class="landing-features">
              <div><span class="feature-icon">▤</span><strong>Organiza</strong><small>Tu biblioteca, en un solo lugar.</small></div>
              <div><span class="feature-icon">↗</span><strong>Conecta</strong><small>Escuelas y comunidades lectoras.</small></div>
              <div><span class="feature-icon">✳</span><strong>Inspira</strong><small>Más oportunidades para aprender.</small></div>
            </div>
            <div class="landing-quote"><span>“</span><p>Cada libro es una puerta a un mundo nuevo.<small>CREZCAMOS JUNTOS A TRAVÉS DE LA LECTURA</small></p></div>
          </section>
          <section class="auth-card" id="acceso" aria-labelledby="auth-title">
            <div class="auth-card-icon" aria-hidden="true">✳</div>
            <div class="auth-eyebrow">TU ESPACIO DE GESTIÓN</div>
            <h2 id="auth-title">${title}</h2>
            <p class="auth-description">${description}</p>
            <form id="auth-form">
              ${mode === 'login' ? `
                <label for="username">Usuario</label>
                <input id="username" name="username" type="text" autocomplete="username" placeholder="Tu nombre de usuario" required minlength="3" maxlength="32" />
                <div class="password-label"><label for="password">Contraseña</label><button type="button" class="text-button" id="recover">¿Olvidaste tu contraseña?</button></div>
                <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Tu contraseña" required maxlength="128" />
              ` : mode === 'recovery' ? `
                <label for="email">Correo de recuperación</label>
                <input id="email" name="email" type="email" autocomplete="email" placeholder="tu@correo.com" required maxlength="254" />
              ` : `
                <label for="password">Nueva contraseña</label>
                <input id="password" name="password" type="password" autocomplete="new-password" placeholder="Mínimo 12 caracteres" required minlength="12" maxlength="128" />
                <label for="confirm-password">Confirmar contraseña</label>
                <input id="confirm-password" type="password" autocomplete="new-password" placeholder="Repite tu contraseña" required minlength="12" maxlength="128" />
              `}
              <p id="form-message" class="form-message" role="status" aria-live="polite" hidden></p>
              <button class="auth-submit" type="submit">${mode === 'login' ? 'Ingresar a BiblioRed' : mode === 'recovery' ? 'Enviar enlace' : 'Guardar contraseña'} <span aria-hidden="true">→</span></button>
            </form>
            ${mode !== 'login' ? '<button class="back-button" type="button" id="back-login">← Volver al inicio de sesión</button>' : '<p class="auth-help">¿Necesitas una cuenta? <strong>Contacta a tu administrador.</strong></p>'}
            <div class="auth-security"><span aria-hidden="true">◇</span> Un espacio creado para nuestra comunidad educativa</div>
          </section>
        </main>
        <footer class="landing-footer"><span>© BiblioRed · Bibliotecas que conectan</span><span>Un proyecto para crecer juntos <span aria-hidden="true">♥</span></span></footer>
      </div>
    `
    document.querySelector('#recover')?.addEventListener('click', () => renderAuth('recovery'))
    document.querySelector('#back-login')?.addEventListener('click', async () => {
      if (recovering) {
        const { error } = await supabase.auth.signOut({ scope: 'local' })
        if (error) {
          showMessage('No se pudo cerrar la sesión. Inténtalo nuevamente.')
          return
        }
        recovering = false
      }
      renderAuth()
    })
    document.querySelector('#auth-form').addEventListener('submit', async (event) => {
      event.preventDefault()
      const button = event.currentTarget.querySelector('button[type="submit"]')
      button.disabled = true
      try {
        if (mode === 'recovery') {
          const email = document.querySelector('#email').value.trim()
          const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}${import.meta.env.BASE_URL}` })
          if (error) throw error
          showMessage('Si el correo está asociado a una cuenta, recibirás un enlace de recuperación.', 'success')
        } else if (mode === 'password') {
          const password = document.querySelector('#password').value
          if (password !== document.querySelector('#confirm-password').value) {
            showMessage('Las contraseñas no coinciden.')
            return
          }
          const { error } = await supabase.auth.updateUser({ password })
          if (error) throw error
          recovering = false
          const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
          if (signOutError) throw signOutError
          renderAuth()
          showMessage('Contraseña actualizada. Ya puedes iniciar sesión.', 'success')
        } else {
          const username = document.querySelector('#username').value.trim().toLowerCase()
          const password = document.querySelector('#password').value
          const { data, error } = await supabase.functions.invoke('login', { body: { username, password } })
          if (error || !data?.access_token || !data?.refresh_token) {
            showMessage('No se pudo iniciar sesión. Revisa tus datos o inténtalo más tarde.')
            return
          }
          const { error: sessionError } = await supabase.auth.setSession(data)
          if (sessionError) throw sessionError
        }
      } catch {
        showMessage('No se pudo completar la solicitud. Inténtalo nuevamente.')
      } finally {
        button.disabled = false
      }
    })
  }

  function showDashboard() {
    renderDashboard(async () => {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) {
        window.alert('No se pudo cerrar la sesión. Inténtalo nuevamente.')
      }
    })
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') recovering = true
    if (recovering && session) renderAuth('password')
    else if (session) showDashboard()
    else renderAuth()
  })
}
