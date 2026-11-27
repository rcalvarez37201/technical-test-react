import { ArrowDownWideNarrow, ArrowUpNarrowWide, FileText, Plus, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { User } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { SearchInput } from '../../components/ui/SearchInput'
import { Skeleton } from '../../components/ui/Skeleton'
import { useCreatePost } from '../../hooks/usePostMutations'
import { usePosts } from '../../hooks/usePosts'
import { tokenize } from '../../lib/search'
import { filterPosts, type PostSort } from './filterPosts'
import { PostForm } from './PostForm'
import { PostItem } from './PostItem'

export function UserPosts({ user }: { user: User }) {
  const { data: posts, isPending, isError, error, refetch, isFetching } = usePosts(user.id)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<PostSort>('newest')
  const [creating, setCreating] = useState(false)
  const createPost = useCreatePost(user.id)

  const tokens = useMemo(() => tokenize(query), [query])
  const visible = useMemo(() => filterPosts(posts ?? [], tokens, sort), [posts, tokens, sort])

  return (
    <section aria-labelledby="posts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="posts-heading" className="text-lg font-semibold">
            Publicaciones
          </h2>
          {posts && (
            <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
              {tokens.length > 0
                ? `${visible.length} de ${posts.length} publicaciones`
                : `${posts.length} publicaciones`}
            </p>
          )}
        </div>
        {!creating && (
          <Button
            onClick={() => setCreating(true)}
            disabled={!posts}
            icon={<Plus aria-hidden="true" className="size-4" />}
          >
            Nueva publicación
          </Button>
        )}
      </div>

      {creating && (
        <div className="animate-fade-in rounded-2xl border border-brand-500/30 bg-white p-4 shadow-sm sm:p-5 dark:bg-slate-900/50">
          <h3 className="mb-4 font-semibold">Nueva publicación</h3>
          <PostForm
            submitLabel="Publicar"
            submittingLabel="Publicando…"
            onCancel={() => setCreating(false)}
            onSubmit={async (values) => {
              try {
                await createPost.mutateAsync(values)
              } catch (error) {
                toast.error('No se pudo publicar', { description: (error as Error).message })
                throw error
              }
              toast.success('Publicación creada', { description: values.title })
              setCreating(false)
              setQuery('') // make sure the new post isn't hidden by an active search
              setSort('newest')
            }}
          />
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex-1">
          <SearchInput
            label="Buscar publicaciones"
            placeholder="Buscar en título o texto…"
            value={query}
            onChange={setQuery}
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}
          aria-label={
            sort === 'newest' ? 'Ordenar: más antiguas primero' : 'Ordenar: más recientes primero'
          }
          icon={
            sort === 'newest' ? (
              <ArrowDownWideNarrow aria-hidden="true" className="size-4" />
            ) : (
              <ArrowUpNarrowWide aria-hidden="true" className="size-4" />
            )
          }
        >
          <span className="hidden sm:inline">{sort === 'newest' ? 'Recientes' : 'Antiguas'}</span>
        </Button>
      </div>

      {isPending ? (
        <PostsSkeleton />
      ) : isError ? (
        <ErrorState
          title="No se pudieron cargar las publicaciones"
          message={error.message}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<FileText aria-hidden="true" className="size-6" />}
          title="Sin publicaciones"
          description={`${user.name} aún no ha publicado nada.`}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX aria-hidden="true" className="size-6" />}
          title="Ninguna publicación coincide"
          description={`No hay resultados para «${query.trim()}».`}
          action={
            <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
              Limpiar búsqueda
            </Button>
          }
        />
      ) : (
        <ul aria-label={`Publicaciones de ${user.name}`} className="space-y-3">
          {visible.map((post) => (
            <li key={post.id}>
              <PostItem post={post} tokens={tokens} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function PostsSkeleton() {
  return (
    <div role="status" aria-label="Cargando publicaciones" className="space-y-3">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  )
}
