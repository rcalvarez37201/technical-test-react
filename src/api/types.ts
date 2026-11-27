export interface User {
  id: number
  name: string
  username: string
  email: string
  phone: string
  website: string
  address: {
    street: string
    suite: string
    city: string
    zipcode: string
  }
  company: {
    name: string
    catchPhrase: string
  }
}

export interface Post {
  id: number
  userId: number
  title: string
  body: string
  /**
   * True for posts created in this session. JSONPlaceholder doesn't persist writes,
   * so these only exist in the client cache and must never be sent back to the API.
   */
  isLocal?: boolean
}

export interface Comment {
  id: number
  postId: number
  name: string
  email: string
  body: string
}

export interface PostInput {
  title: string
  body: string
}
