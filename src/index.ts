import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { app } from './app.js'
import { env } from './config/env.js'
import { logger } from './logger.js'
import { setIo } from './io.js'

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: { origin: '*' },
})

setIo(io)

io.on('connection', (socket) => {
  logger.debug({ id: socket.id }, 'client connected')
  socket.on('disconnect', () => {
    logger.debug({ id: socket.id }, 'client disconnected')
  })
})

httpServer.listen(env.PORT, () => {
  logger.info(`Microblogg server running on http://localhost:${env.PORT}`)
})
