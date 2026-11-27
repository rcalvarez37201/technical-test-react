export const API_URL = 'https://jsonplaceholder.typicode.com'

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
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', ...init.headers },
    })
  } catch (error) {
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
