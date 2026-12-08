/*
 * Trois zones (ADR-0009) : `/` app publique, `/admin` back-office, `/api/v1` endpoints.
 * Pas d'inscription libre : un compte admin se crée avec `node ace admin:create`.
 */

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import app from '@adonisjs/core/services/app'
import router from '@adonisjs/core/services/router'

// L'app publique est une PWA compilée dans `public/` ; ses fichiers sont servis par le middleware statique.
router.get('/', ({ response }) => response.download(app.publicPath('index.html')))

router
  .group(() => {
    router.get('health', () => ({ status: 'ok' }))
  })
  .prefix('/api/v1')

router
  .group(() => {
    router
      .group(() => {
        router.get('login', [controllers.Session, 'create'])
        router.post('login', [controllers.Session, 'store'])
      })
      .use(middleware.guest())

    router
      .group(() => {
        router.on('/').renderInertia('dashboard', {}).as('dashboard')
        router.post('logout', [controllers.Session, 'destroy'])
      })
      .use(middleware.auth())
  })
  .prefix('/admin')
