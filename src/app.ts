import express from 'express'
import { errorHandler } from './middleware/errorHandler.js'
import { postsRouter } from './routes/posts.js'
import { topicsRouter } from './routes/topics.js'

export const app = express()

app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.use('/posts', postsRouter)
app.use('/topics', topicsRouter)

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use(errorHandler)
