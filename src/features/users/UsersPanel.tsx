import clsx from 'clsx'
import { ArrowDownAZ, ArrowUpZA, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Highlight } from '../../components/ui/Highlight'
import { SearchInput } from '../../components/ui/SearchInput'
import { Skeleton } from '../../components/ui/Skeleton'
import { useUsers } from '../../hooks/useUsers'
import { resultCount } from '../../lib/format'
import { tokenize } from '../../lib/search'
import { filterUsers, type UserSort } from './filterUsers'

interface UsersPanelProps {
  selectedUserId: number | null
  onSelect: (userId: number) => void
}

/**
 * Searchable, sortable list of users. Filtering happens client-side: there are
 * only 10 users, and it lets us search nested fields (city, company) accent- and
 * case-insensitively with no network round trips.
 */
export function UsersPanel({ selectedUserId, onSelect }: UsersPanelProps) {
  const { data: users, isPending, isError, error, refetch, isFetching } = useUsers()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<UserSort>('name-asc')

  // Derived state: the visible list is computed from the query, never stored.
  const tokens = useMemo(() => tokenize(query), [query])
  const matches = useMemo(() => filterUsers(users ?? [], tokens, sort), [users, tokens, sort])

  return (
    <section aria-labelledby="users-heading" className="flex min-h-0 flex-col">
      <div className="space-y-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <h2 id="users-heading" className="text-base font-semibold">
            Users
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSort(sort === 'name-asc' ? 'name-desc' : 'name-asc')}
            // The accessible name includes the visible text (WCAG 2.5.3) and says what a click does.
            aria-label={sort === 'name-asc' ? 'A–Z, sort Z to A' : 'Z–A, sort A to Z'}
            title={sort === 'name-asc' ? 'Sorted A→Z' : 'Sorted Z→A'}
            icon={
              sort === 'name-asc' ? (
                <ArrowDownAZ aria-hidden="true" className="size-4" />
              ) : (
                <ArrowUpZA aria-hidden="true" className="size-4" />
              )
            }
          >
            {sort === 'name-asc' ? 'A–Z' : 'Z–A'}
          </Button>
        </div>
        <SearchInput
          label="Search users"
          placeholder="Name, email, city, company…"
          value={query}
          onChange={setQuery}
        />
        {users && (
          // role="status" announces the new count to screen readers as the user types.
          <p role="status" className="text-xs text-slate-500 dark:text-slate-400">
            {resultCount(matches.length, users.length, 'user', tokens.length > 0)}
          </p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {isPending ? (
          <UsersSkeleton />
        ) : isError ? (
          <div className="p-2">
            <ErrorState
              title="Couldn't load users"
              message={error.message}
              onRetry={() => void refetch()}
              retrying={isFetching}
            />
          </div>
        ) : matches.length === 0 ? (
          <EmptyState
            icon={<SearchX aria-hidden="true" className="size-6" />}
            title="No users match"
            description={`Nothing found for “${query.trim()}”.`}
            action={
              <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <ul aria-label="Users" className="space-y-1">
            {matches.map(({ user, hint }) => {
              const selected = user.id === selectedUserId
              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(user.id)}
                    data-user-id={user.id}
                    aria-current={selected || undefined}
                    className={clsx(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                      selected
                        ? 'bg-brand-50 ring-1 ring-brand-500/30 dark:bg-brand-500/10'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/60',
                    )}
                  >
                    <Avatar seed={user.id} name={user.name} />
                    <span className="min-w-0 flex-1">
                      <span
                        className={clsx(
                          'block truncate text-sm font-medium',
                          selected && 'text-brand-700 dark:text-brand-100',
                        )}
                      >
                        <Highlight text={user.name} tokens={tokens} />
                      </span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        @<Highlight text={user.username} tokens={tokens} /> ·{' '}
                        <Highlight text={user.company.name} tokens={tokens} />
                      </span>
                      {/* Explains matches on fields the row doesn't show, e.g. "City: Gwenborough". */}
                      {hint && (
                        <span className="mt-1 inline-flex max-w-full items-center gap-1 truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          <span className="capitalize">{hint.label}: </span>
                          <span className="truncate">
                            <Highlight text={hint.value} tokens={tokens} />
                          </span>
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

/** Same rhythm as the real rows, so nothing jumps when the data arrives. */
function UsersSkeleton() {
  return (
    <div role="status" aria-label="Loading users" className="space-y-1">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
