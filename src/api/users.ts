import { request } from './client'
import type { User } from './types'

export function getUsers(signal?: AbortSignal) {
  return request<User[]>('/users', { signal })
}
