import type { Request, Response, NextFunction } from 'express'
import { env } from '../config/env.js'
import { logger } from '../logger.js'

export interface Student {
  acronym: string
}

interface CacheEntry {
  data: Student
  expiresAt: number
}

const cache = new Map<string, CacheEntry>()

export async function apiKeyAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const apiKey = (req.headers['x-api-key'] as string) ?? (req.query.api_key as string)

  if (!apiKey) {
    res.status(401).json({ error: 'Missing API key' })
    return
  }

  if (env.DEV_API_KEY && apiKey === env.DEV_API_KEY) {
    res.locals.student = { acronym: 'dev' } satisfies Student
    next()
    return
  }

  const cached = cache.get(apiKey)
  if (cached && Date.now() < cached.expiresAt) {
    res.locals.student = cached.data
    next()
    return
  }

  try {
    const response = await fetch(`${env.API_KEY_SERVER_URL}/service/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Service-Token': env.SERVICE_TOKEN,
      },
      body: JSON.stringify({ apiKey }),
    })

    const result = (await response.json()) as { valid: boolean; acronym?: string }

    if (!result.valid || !result.acronym) {
      res.status(401).json({ error: 'Invalid API key' })
      return
    }

    const student: Student = { acronym: result.acronym }
    cache.set(apiKey, { data: student, expiresAt: Date.now() + env.KEY_CACHE_TTL_MS })
    res.locals.student = student
    next()
  } catch (err) {
    logger.error({ err }, 'API key server unreachable')
    res.status(503).json({ error: 'Authentication service unavailable' })
  }
}
