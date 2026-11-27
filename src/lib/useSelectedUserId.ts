import { useCallback, useEffect, useState } from 'react'

const PARAM = 'user'

function readFromUrl(): number | null {
  const value = Number(new URLSearchParams(window.location.search).get(PARAM))
  return Number.isInteger(value) && value > 0 ? value : null
}

/**
 * Selected user id kept in the URL (`?user=3`) instead of plain state, so a
 * reload or a shared link opens the same user, and the browser/phone back
 * button returns to the list. A router would be overkill for a single param.
 */
export function useSelectedUserId() {
  const [userId, setUserId] = useState(readFromUrl)

  useEffect(() => {
    const onPopState = () => setUserId(readFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const select = useCallback((next: number | null) => {
    setUserId(next)
    const url = new URL(window.location.href)
    if (next === null) url.searchParams.delete(PARAM)
    else url.searchParams.set(PARAM, String(next))
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
  }, [])

  return [userId, select] as const
}
