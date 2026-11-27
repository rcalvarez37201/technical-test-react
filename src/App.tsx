import clsx from 'clsx'
import { MousePointerClick } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from './components/ui/EmptyState'
import { UsersPanel } from './features/users/UsersPanel'

export function App() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)

  return (
    <div className="flex min-h-dvh flex-col">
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
            selectedUserId !== null && 'hidden lg:flex',
          )}
        >
          <UsersPanel selectedUserId={selectedUserId} onSelect={setSelectedUserId} />
        </aside>

        <main className={clsx('min-w-0', selectedUserId === null && 'hidden lg:block')}>
          {selectedUserId === null ? (
            <div className="grid h-full place-items-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <EmptyState
                icon={<MousePointerClick aria-hidden="true" className="size-6" />}
                title="Selecciona un usuario"
                description="Verás sus publicaciones y podrás crear nuevas."
              />
            </div>
          ) : (
            <p>Usuario {selectedUserId}</p>
          )}
        </main>
      </div>
    </div>
  )
}
