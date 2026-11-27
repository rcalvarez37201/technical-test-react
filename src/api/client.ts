export const API_URL = 'https://jsonplaceholder.typicode.com'

/** A request that hangs would otherwise leave a skeleton on screen forever. */
export const REQUEST_TIMEOUT_MS = 10_000

/**
 * Error thrown for any failed request. `status` is the HTTP status code,
 * or 0 when the request never reached the server (offline, DNS, CORS…).
 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * Thin `fetch` wrapper: prefixes the base URL, sends/accepts JSON and turns
 * network failures and non-2xx responses into a user-facing `ApiError`.
 * Small enough that a client library like axios wouldn't pay for itself.
 */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      // Abort on whichever comes first: React Query cancelling, or our timeout.
      signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', ...init.headers },
    })
  } catch (error) {
    if (timeout.aborted) throw new ApiError(0, 'The server took too long to respond.')
    // Let React Query treat cancellations as such instead of as failures.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, "Couldn't reach the server. Check your connection.")
  }

  if (!response.ok) {
    throw new ApiError(response.status, `The server responded with an error (${response.status}).`)
  }

  // Every endpoint (DELETE included, which returns `{}`) responds with JSON.
  return (await response.json()) as T
}
