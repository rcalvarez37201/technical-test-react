import { useQuery } from '@tanstack/react-query'
import { getUsers } from '../api/users'

export const usersQueryKey = ['users'] as const

/** All users. Fetched once and cached for the whole session (see lib/queryClient). */
export function useUsers() {
  return useQuery({
    queryKey: usersQueryKey,
    queryFn: ({ signal }) => getUsers(signal),
  })
}
