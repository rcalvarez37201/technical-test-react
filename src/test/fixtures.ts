import type { Comment, Post, User } from '../api/types'

function user(id: number, overrides: Partial<User>): User {
  return {
    id,
    name: `User ${id}`,
    username: `user${id}`,
    email: `user${id}@example.com`,
    phone: '000-000',
    website: `user${id}.dev`,
    address: { street: 'Main St', suite: 'Apt. 1', city: 'Springfield', zipcode: '00000' },
    company: { name: `Company ${id}`, catchPhrase: 'Lorem ipsum' },
    ...overrides,
  }
}

export const users: User[] = [
  user(1, {
    name: 'Leanne Graham',
    username: 'Bret',
    email: 'sincere@april.biz',
    address: { street: 'Kulas Light', suite: 'Apt. 556', city: 'Gwenborough', zipcode: '92998' },
    company: { name: 'Romaguera-Crona', catchPhrase: 'Multi-layered client-server neural-net' },
  }),
  user(2, {
    name: 'Ervin Howell',
    username: 'Antonette',
    email: 'shanna@melissa.tv',
    address: { street: 'Victor Plains', suite: 'Suite 879', city: 'Wisokyburgh', zipcode: '90566' },
    company: { name: 'Deckow-Crist', catchPhrase: 'Proactive didactic contingency' },
  }),
  user(3, {
    name: 'José Martínez',
    username: 'jmartinez',
    email: 'jose@example.com',
    address: { street: 'Calle Mayor', suite: '2B', city: 'Málaga', zipcode: '29001' },
    company: { name: 'Acme Ibérica', catchPhrase: 'Soluciones a medida' },
  }),
]

export const postsByUser: Record<number, Post[]> = {
  1: [
    { id: 1, userId: 1, title: 'sunt aut facere repellat', body: 'quia et suscipit recusandae' },
    { id: 2, userId: 1, title: 'qui est esse', body: 'est rerum tempore vitae sequi' },
  ],
  2: [
    {
      id: 11,
      userId: 2,
      title: 'et ea vero quia laudantium',
      body: 'delectus reiciendis molestiae',
    },
  ],
  3: [],
}

export const commentsByPost: Record<number, Comment[]> = {
  1: [
    {
      id: 1,
      postId: 1,
      name: 'id labore ex et quam',
      email: 'eliseo@gardner.biz',
      body: 'laudantium enim',
    },
  ],
}
