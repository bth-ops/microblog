import { Router } from 'express'
import { db } from '../db.js'

export const topicsRouter = Router()

topicsRouter.get('/current', (_req, res) => {
  const row = db
    .prepare('SELECT topic FROM topics WHERE active = 1 ORDER BY id DESC LIMIT 1')
    .get() as { topic: string } | undefined

  if (!row) {
    res.status(404).json({ error: 'No active topic' })
    return
  }

  res.json({ topic: row.topic })
})
