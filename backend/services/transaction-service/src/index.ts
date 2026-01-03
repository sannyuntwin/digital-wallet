const fastify = require('fastify')({ logger: true })

// Register routes
const transactionRoutes = require('./routes/transaction.routes')

// Register plugins
fastify.register(require('@fastify/env'), {
  schema: {
    type: 'object',
    required: ['PORT'],
    properties: {
      PORT: { type: 'string', default: '3002' },
      DB_HOST: { type: 'string', default: 'localhost' },
      DB_PORT: { type: 'string', default: '5432' },
      DB_NAME: { type: 'string', default: 'digital_wallet' },
      DB_USER: { type: 'string', default: 'wallet_user' },
      DB_PASSWORD: { type: 'string', default: 'wallet_password_123' }
    }
  }
})

fastify.register(transactionRoutes)

// Start server
const start = async () => {
  try {
    const port = process.env.PORT || 3002
    await fastify.listen({ port, host: '0.0.0.0' })
    console.log(`Transaction Service running on port ${port}`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()