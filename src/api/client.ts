export const API_URL = 'https://jsonplaceholder.typicode.com'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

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
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión.')
  }

  if (!response.ok) {
    throw new ApiError(response.status, `El servidor respondió con un error (${response.status}).`)
  }

  // DELETE responds with an empty object; every other call returns JSON as well.
  return (await response.json()) as T
}
