import { useCallback, useEffect, useState } from 'react'

const PARAM = 'user'
/** Marks history entries this hook pushed, so "back to the list" can pop them instead of stacking more. */
const PUSHED = 'posts-explorer:user'

function readFromUrl(): number | null {
  const value = Number(new URLSearchParams(window.location.search).get(PARAM))
  return Number.isInteger(value) && value > 0 ? value : null
}

function urlFor(userId: number | null) {
  const url = new URL(window.location.href)
  if (userId === null) url.searchParams.delete(PARAM)
  else url.searchParams.set(PARAM, String(userId))
  return url
}

/**
 * Selected user id kept in the URL (`?user=3`) instead of plain state, so a
 * reload or a shared link opens the same user, and the browser/phone back
 * button returns to the list. A router would be overkill for a single param.
 *
 * History stays flat: list → user adds one entry; switching users replaces it;
 * going back to the list pops it. So "back" never reopens a user it just left.
 */
export function useSelectedUserId() {
  const [userId, setUserId] = useState(readFromUrl)

  useEffect(() => {
    const onPopState = () => setUserId(readFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const select = useCallback((next: number | null, { replace = false } = {}) => {
    const current = readFromUrl()
    if (next === current) return
    const pushedByUs = window.history.state === PUSHED

    if (next === null && pushedByUs && !replace) {
      window.history.back() // popstate brings the state back in sync
      return
    }
    setUserId(next)
    if (current === null && next !== null && !replace) {
      window.history.pushState(PUSHED, '', urlFor(next))
    } else {
      window.history.replaceState(pushedByUs ? PUSHED : null, '', urlFor(next))
    }
  }, [])

  return [userId, select] as const
}
