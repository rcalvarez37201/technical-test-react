import { http, HttpResponse, delay } from 'msw'
import { API_URL, ApiError, REQUEST_TIMEOUT_MS, request } from './client'
import { server } from '../test/server'

describe('request', () => {
  test('turns HTTP errors into an ApiError with the status', async () => {
    server.use(http.get(`${API_URL}/boom`, () => new HttpResponse(null, { status: 503 })))
    await expect(request('/boom')).rejects.toMatchObject({ name: 'ApiError', status: 503 })
  })

  test('gives up on a hanging request with a clear message', async () => {
    // Simulate the timeout firing immediately instead of waiting 10 real seconds.
    const timeoutSpy = vi
      .spyOn(AbortSignal, 'timeout')
      .mockImplementation(() => AbortSignal.abort(new DOMException('timeout', 'TimeoutError')))
    server.use(
      http.get(`${API_URL}/slow`, async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )

    const error = await request('/slow').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 0, message: 'The server took too long to respond.' })
    expect(timeoutSpy).toHaveBeenCalledWith(REQUEST_TIMEOUT_MS)
  })
})
