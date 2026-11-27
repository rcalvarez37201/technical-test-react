import clsx from 'clsx'
import { ArrowLeft, MousePointerClick } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { toast, Toaster } from 'sonner'
import { ThemeToggle } from './components/ThemeToggle'
import { Button } from './components/ui/Button'
import { EmptyState } from './components/ui/EmptyState'
import { UserPosts } from './features/posts/UserPosts'
import { UserCard } from './features/users/UserCard'
import { UsersPanel } from './features/users/UsersPanel'
import { useUsers } from './hooks/useUsers'
import { useTheme } from './lib/theme'
import { useSelectedUserId } from './lib/useSelectedUserId'

/**
 * Master/detail layout: users on the left, the selected user's profile and posts
 * on the right. On small screens they behave as two pages (list → detail).
 */
export function App() {
  const [theme, setTheme] = useTheme()
  const [selectedUserId, setSelectedUserId] = useSelectedUserId()
  const { data: users } = useUsers()
  const selectedUser = users?.find((user) => user.id === selectedUserId)

  function selectUser(userId: number | null) {
    setSelectedUserId(userId)
    // On mobile the detail replaces the list, so start it from the top.
    window.scrollTo({ top: 0 })
  }

  // A shared link may point to a user that doesn't exist: say so and clean the URL.
  useEffect(() => {
    if (users && selectedUserId !== null && !selectedUser) {
      toast.error('User not found', { description: `There is no user with id ${selectedUserId}.` })
      setSelectedUserId(null, { replace: true })
    }
  }, [users, selectedUserId, selectedUser, setSelectedUserId])

  // On small screens the list and the detail replace each other, which would leave keyboard
  // and screen reader focus on a hidden element. Move it to where the user now is.
  const previousUserId = useRef(selectedUserId)
  useEffect(() => {
    const previous = previousUserId.current
    previousUserId.current = selectedUser?.id ?? null
    if (previous === (selectedUser?.id ?? null)) return
    if (window.matchMedia('(min-width: 64rem)').matches) return // both panes visible
    const target = selectedUser
      ? document.getElementById('user-detail-heading')
      : document.querySelector<HTMLElement>(`[data-user-id="${previous}"]`)
    target?.focus({ preventScroll: true })
  }, [selectedUser])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Portaled out of #root so toasts stay on top and clickable while a modal makes the app inert. */}
      {createPortal(
        <Toaster
          position="top-right"
          theme={theme}
          richColors
          closeButton
          // Below the sticky header, which grows by the status bar height in the Android app.
          offset={{ top: 'calc(72px + var(--inset-top))' }}
          mobileOffset={{ top: 'calc(64px + var(--inset-top))' }}
        />,
        document.body,
      )}

      {/* pt: keeps the header (and the theme switch) below the phone's status bar. */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 pt-[var(--inset-top)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-7" />
          <h1 className="text-base font-semibold tracking-tight">Posts Explorer</h1>
          <span className="hidden text-sm text-slate-500 sm:inline dark:text-slate-400">
            · JSONPlaceholder
          </span>
          <div className="ml-auto">
            <ThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-6 px-4 pt-4 pb-[calc(1rem+var(--inset-bottom))] sm:px-6 sm:pt-6 sm:pb-[calc(1.5rem+var(--inset-bottom))] lg:grid-cols-[22rem_1fr] lg:items-stretch">
        <aside
          className={clsx(
            'overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-20 lg:flex lg:h-[calc(100dvh-6.5rem)] lg:flex-col dark:border-slate-800 dark:bg-slate-900/50',
            // On small screens the list and the detail are two "pages".
            selectedUser && 'hidden lg:flex',
          )}
        >
          <UsersPanel selectedUserId={selectedUserId} onSelect={selectUser} />
        </aside>

        <main className={clsx('min-w-0', !selectedUser && 'hidden lg:block')}>
          {selectedUser ? (
            <div className="space-y-6">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2 lg:hidden"
                onClick={() => selectUser(null)}
                icon={<ArrowLeft aria-hidden="true" className="size-4" />}
              >
                Users
              </Button>
              <UserCard user={selectedUser} />
              {/* Keyed so the search box and sort reset when switching users. */}
              <UserPosts key={selectedUser.id} user={selectedUser} />
            </div>
          ) : (
            <div className="grid h-full place-items-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <EmptyState
                icon={<MousePointerClick aria-hidden="true" className="size-6" />}
                title="Select a user"
                description="You'll see their posts and be able to write new ones."
              />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
