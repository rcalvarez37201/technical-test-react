import clsx from 'clsx'
import { ArrowLeft, MousePointerClick } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Toaster } from 'sonner'
import { Button } from './components/ui/Button'
import { EmptyState } from './components/ui/EmptyState'
import { UserPosts } from './features/posts/UserPosts'
import { UserCard } from './features/users/UserCard'
import { UsersPanel } from './features/users/UsersPanel'
import { useUsers } from './hooks/useUsers'

export function App() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const { data: users } = useUsers()
  const selectedUser = users?.find((user) => user.id === selectedUserId)

  function selectUser(userId: number | null) {
    setSelectedUserId(userId)
    // On mobile the detail replaces the list, so start it from the top.
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Portaled out of #root so toasts stay interactive (and on top) while a modal makes the app inert. */}
      {createPortal(
        <Toaster position="top-right" theme="system" richColors closeButton />,
        document.body,
      )}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <img src="/favicon.svg" alt="" className="size-7" />
          <h1 className="text-base font-semibold tracking-tight">Posts Explorer</h1>
          <span className="hidden text-sm text-slate-500 sm:inline dark:text-slate-400">
            · JSONPlaceholder
          </span>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-4 sm:px-6 sm:py-6 lg:grid-cols-[22rem_1fr]">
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
                Usuarios
              </Button>
              <UserCard user={selectedUser} />
              {/* Keyed so the search box resets when switching users. */}
              <UserPosts key={selectedUser.id} user={selectedUser} />
            </div>
          ) : (
            <div className="grid h-full place-items-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <EmptyState
                icon={<MousePointerClick aria-hidden="true" className="size-6" />}
                title="Selecciona un usuario"
                description="Verás sus publicaciones y podrás crear nuevas."
              />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
