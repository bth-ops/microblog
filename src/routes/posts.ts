import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { db } from '../db.js'
import type { PostRow } from '../db.js'
import { getIo } from '../io.js'
import { apiKeyAuth } from '../middleware/apiKeyAuth.js'
import type { Student } from '../middleware/apiKeyAuth.js'

export const postsRouter = Router()

const createSchema = z.object({
  body: z.string().min(1).max(280),
})

postsRouter.get('/', (_req, res) => {
  const posts = db
    .prepare('SELECT * FROM posts ORDER BY created_at DESC LIMIT 50')
    .all() as PostRow[]
  res.json(posts)
})

postsRouter.post('/', apiKeyAuth, (req, res) => {
  const result = createSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message ?? 'Invalid body' })
    return
  }

  const student = res.locals.student as Student
  const post: PostRow = {
    id: randomUUID(),
    author: student.acronym,
    body: result.data.body,
    created_at: new Date().toISOString(),
  }

  db.prepare('INSERT INTO posts (id, author, body, created_at) VALUES (?, ?, ?, ?)').run(
    post.id,
    post.author,
    post.body,
    post.created_at,
  )

  getIo().emit('post:new', post)

  res.status(201).json(post)
})
