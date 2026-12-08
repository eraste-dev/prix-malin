import { test } from '@japa/runner'

test.group('Zones du monolithe (ADR-0009)', () => {
  test('répond sur /api/v1/health', async ({ client }) => {
    const response = await client.get('/api/v1/health')
    response.assertStatus(200)
    response.assertBody({ status: 'ok' })
  })

  test('renvoie un visiteur du back-office vers la connexion', async ({ client }) => {
    const response = await client.get('/admin').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/admin/login')
  })

  test("n'offre aucune inscription libre", async ({ client }) => {
    for (const path of ['/signup', '/admin/signup']) {
      const response = await client.get(path)
      response.assertStatus(404)
    }
  })
})
