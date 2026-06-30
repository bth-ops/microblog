import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'
import { db } from '../db.js'

// Socket.io emit är no-op i tester
vi.mock('../io.js', () => ({
  getIo: () => ({ emit: vi.fn() }),
}))

describe('GET /posts', () => {
  beforeEach(() => {
    db.exec('DELETE FROM posts')
  })

  it('returns empty array when no posts exist', async () => {
    const res = await request(app).get('/posts')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })
})

describe('POST /posts', () => {
  beforeEach(() => {
    db.exec('DELETE FROM posts')
  })

  it('creates a post with valid API key', async () => {
    const res = await request(app)
      .post('/posts')
      .set('x-api-key', 'dev-local-key')
      .send({ body: 'Hello from tests' })

    expect(res.status).toBe(201)
    expect(res.body.body).toBe('Hello from tests')
    expect(res.body.author).toBe('dev')
    expect(res.body).toHaveProperty('id')
  })

  it('returns 401 without API key', async () => {
    const res = await request(app).post('/posts').send({ body: 'Hello' })
    expect(res.status).toBe(401)
  })

  it('returns 400 when body is missing', async () => {
    const res = await request(app)
      .post('/posts')
      .set('x-api-key', 'dev-local-key')
      .send({})
    expect(res.status).toBe(400)
  })

  it('returns 400 when body exceeds 280 chars', async () => {
    const res = await request(app)
      .post('/posts')
      .set('x-api-key', 'dev-local-key')
      .send({ body: 'x'.repeat(281) })
    expect(res.status).toBe(400)
  })

  it('persists the post so GET /posts returns it', async () => {
    await request(app)
      .post('/posts')
      .set('x-api-key', 'dev-local-key')
      .send({ body: 'Persistent post' })

    const res = await request(app).get('/posts')
    expect(res.body).toHaveLength(1)
    expect(res.body[0].body).toBe('Persistent post')
  })
})
