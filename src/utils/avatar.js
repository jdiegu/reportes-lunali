export const DICEBEAR_STYLE_BASE = 'https://api.dicebear.com/11.x/big-smile/svg'

export function getAvatarSeed(userOrSeed) {
  if (typeof userOrSeed === 'string') {
    const s = userOrSeed.trim()
    return s || 'user'
  }
  const user = userOrSeed || {}
  const seed = (user.avatarSeed ?? '').toString().trim()
  if (seed) return seed
  const username = (user.username ?? '').toString().trim()
  if (username) return username
  const name = (user.name ?? '').toString().trim()
  if (name) return name
  return 'user'
}

export function buildAvatarUrl(seed, options = {}) {
  const safeSeed = (seed ?? '').toString().trim() || 'user'
  const params = new URLSearchParams()
  params.set('seed', safeSeed)
  // DiceBear v11 big-smile (referencia: backgroundColor + radius).
  params.set('backgroundColor', options.backgroundColor || 'ffd5dc')
  params.set('radius', String(options.radius ?? 50))
  if (options.size) params.set('size', String(options.size))
  // Keep style stable/pleasant across the app.
  return `${DICEBEAR_STYLE_BASE}?${params.toString()}`
}

export function getAvatarUrlForUser(user, options = {}) {
  return buildAvatarUrl(getAvatarSeed(user), options)
}

export function generateRandomAvatarSeed(prefix = '') {
  const adjectives = ['luna', 'rosa', 'sol', 'nube', 'cielo', 'brisa', 'miel', 'kiwi', 'coral', 'duna', 'mint', 'nova', 'panda', 'pixel', 'astro', 'berry']
  const nouns = ['gato', 'zorro', 'mapache', 'panda', 'tigre', 'lobo', 'koala', 'delfin', 'foca', 'erizo', 'buho', 'lince']
  const a = adjectives[Math.floor(Math.random() * adjectives.length)]
  const b = nouns[Math.floor(Math.random() * nouns.length)]
  const n = Math.floor(1000 + Math.random() * 9000)
  const base = [prefix, a, b, n].filter(Boolean).join('-')
  return base
}
