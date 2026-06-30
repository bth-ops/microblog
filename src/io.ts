import type { Server } from 'socket.io'

let _io: Server | undefined

export function setIo(io: Server): void {
  _io = io
}

export function getIo(): Server {
  if (!_io) throw new Error('Socket.io server is not initialized')
  return _io
}
