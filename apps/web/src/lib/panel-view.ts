export type PostsView = 'list' | 'cards'

export const POSTS_VIEW_COOKIE = 'blog_posts_view'

/** Sem escolha salva, o tamanho da tela decide: cards no celular, lista no resto. */
export function parsePostsView(value: string | undefined): PostsView | undefined {
  return value === 'list' || value === 'cards' ? value : undefined
}
