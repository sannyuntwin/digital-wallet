const transactionController = require('../controllers/transaction.controller')

interface FastifyInstance {
  post: (path: string, options?: any, handler?: any) => void;
  get: (path: string, options?: any, handler?: any) => void;
}

module.exports = async function (fastify: FastifyInstance, opts: any) {
  fastify.post('/transactions', {
    schema: {
      body: {
        type: 'object',
        required: ['userId', 'type', 'amount'],
        properties: {
          userId: { type: 'number' },
          type: { type: 'string', enum: ['deposit', 'withdrawal', 'transfer'] },
          amount: { type: 'number', minimum: 0.01 },
          description: { type: 'string' }
        }
      }
    }
  }, transactionController.createTransaction)

  fastify.get('/transactions/user/:userId', {
    schema: {
      params: {
        type: 'object',
        properties: {
          userId: { type: 'number' }
        }
      }
    }
  }, transactionController.getUserTransactions)

  fastify.get('/transactions/:transactionId', {
    schema: {
      params: {
        type: 'object',
        properties: {
          transactionId: { type: 'number' }
        }
      }
    }
  }, transactionController.getTransactionById)
}