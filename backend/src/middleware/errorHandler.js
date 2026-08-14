export function notFoundHandler(req, res) {
  res.status(404).json({ error: `No route matches ${req.method} ${req.originalUrl}`, code: 'ROUTE_NOT_FOUND' })
}

// Express recognizes error middleware by its 4-argument signature.
export function errorHandler(err, req, res, next) {
  console.error(err)
  const status = err.status || 500
  res.status(status).json({
    error: err.message || 'Something went wrong on the server.',
    code: err.code || 'INTERNAL_ERROR'
  })
}
