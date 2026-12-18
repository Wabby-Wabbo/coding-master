/** Authenticated Client-to-Host RPC adapter for the Coding Master panel. */

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function failure(code, message, details = {}) {
  return {
    ok: false,
    error: { code: `coding-master/${code}`, message, details },
  }
}

function validateKeys(payload, allowed) {
  for (const key of Object.keys(payload)) {
    if (!allowed.includes(key)) return `Unknown field ${JSON.stringify(key)}`
  }
  return null
}

/**
 * Build the host handler mounted at `/coding-master`.
 *
 * The host Channel route provides browser authentication; this layer only
 * validates the small RPC vocabulary and serializes results or failures.
 * @param {{
 *   overview: (request: {refresh?: boolean, signal?: AbortSignal}) => Promise<object>,
 *   guide: (id: string) => object | null,
 * }} operations service methods shared with the tool
 * @returns {(endpoint: string, payload: unknown, signal?: AbortSignal) => Promise<object>} RPC handler
 */
export function createRpcHandler(operations) {
  return async function handle(endpoint, payload, signal) {
    try {
      if (endpoint === 'overview') {
        const request = payload === undefined || payload === null ? {} : payload
        if (!isPlainObject(request)) return failure('invalid_request', 'The overview request must be an object.')
        const invalidKey = validateKeys(request, ['refresh'])
        if (invalidKey !== null) return failure('invalid_request', invalidKey)
        if (request.refresh !== undefined && typeof request.refresh !== 'boolean') {
          return failure('invalid_request', 'refresh must be a boolean.')
        }
        const value = await operations.overview({ refresh: request.refresh === true, signal })
        return { ok: true, value }
      }

      if (endpoint === 'guide') {
        if (!isPlainObject(payload)) return failure('invalid_request', 'The guide request must be an object.')
        const invalidKey = validateKeys(payload, ['id'])
        if (invalidKey !== null) return failure('invalid_request', invalidKey)
        if (typeof payload.id !== 'string' || payload.id.trim().length === 0 || payload.id.length > 128) {
          return failure('invalid_request', 'A non-empty guide id is required.')
        }
        const id = payload.id.trim()
        const value = operations.guide(id)
        if (value === null) return failure('guide_not_found', `No foundation guide has the id ${JSON.stringify(id)}.`, { id })
        return { ok: true, value }
      }

      return failure('not_found', `Unknown endpoint ${JSON.stringify(endpoint)}.`, { endpoint })
    } catch (error) {
      if (signal?.aborted || error?.name === 'AbortError') {
        return failure('cancelled', 'The request was cancelled.')
      }
      const message = error instanceof Error ? error.message : String(error)
      return failure('internal', message.slice(0, 500))
    }
  }
}
