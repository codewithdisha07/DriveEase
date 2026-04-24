// Converts snake_case keys to camelCase recursively
function toCamel(s) {
  return s.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
}

function transformKeys(obj) {
  if (Array.isArray(obj)) return obj.map(transformKeys)
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [toCamel(k), transformKeys(v)])
    )
  }
  return obj
}

// Express middleware — wraps res.json to auto-camelCase all responses
function camelCaseMiddleware(req, res, next) {
  const originalJson = res.json.bind(res)
  res.json = function (data) {
    return originalJson(transformKeys(data))
  }
  next()
}

module.exports = { transformKeys, camelCaseMiddleware }
