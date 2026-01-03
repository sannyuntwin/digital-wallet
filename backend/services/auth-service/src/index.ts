const Fastify = require('fastify')
const jwt = require('@fastify/jwt')
const authRoutes = require('./routes/auth.routes')

const app = Fastify({ logger: true })

// Initialize database connection
require('./config/database')

app.register(jwt, {
  secret: process.env.JWT_SECRET || 'supersecretkey'
})

app.register(authRoutes)

const start = async () => {
  try {
    const port = process.env.PORT || 3001
    await app.listen({ port, host: '0.0.0.0' })
    console.log(`Auth Service running on port ${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
