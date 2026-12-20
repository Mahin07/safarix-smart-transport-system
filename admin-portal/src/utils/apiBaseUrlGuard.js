// Checks the API address before a production build.
//
// Vite bakes VITE_API_BASE_URL into the bundle at build time. If it is missing,
// the portal silently falls back to http://127.0.0.1:5000/api/v1 (the visitor's
// own computer) and every API call fails. Stop the build instead.
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

export function assertProductionApiBaseUrl({ command, mode, value }) {
  if (command !== 'build' || mode !== 'production') return

  const raw = String(value ?? '').trim()
  if (!raw) {
    throw new Error(
      'VITE_API_BASE_URL is not set. Set it to the backend address ending in /api/v1 ' +
        '(for example https://your-api.onrender.com/api/v1) before building for production.',
    )
  }

  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error(
      'VITE_API_BASE_URL must be a full address such as https://your-api.onrender.com/api/v1.',
    )
  }

  if (url.protocol === 'https:') return
  if (url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname)) return
  throw new Error(
    'VITE_API_BASE_URL must use https:// (browsers block http:// API calls from an https site). ' +
      'Plain http:// is allowed only for localhost builds.',
  )
}
