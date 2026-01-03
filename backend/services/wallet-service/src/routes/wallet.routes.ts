const walletController = require('../controllers/wallet.controller')

interface FastifyInstance {
  post: (path: string, options?: any, handler?: any) => void;
  get: (path: string, options?: any, handler?: any) => void;
  put: (path: string, options?: any, handler?: any) => void;
}

module.exports = async function (fastify: FastifyInstance, opts: any) {
  fastify.post('/wallets', {
    schema: {
      body: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: { type: 'number' }
        }
      }
    }
  }, walletController.createWallet)

  fastify.get('/wallets/:userId', {
    schema: {
      params: {
        type: 'object',
        properties: {
          userId: { type: 'number' }
        }
      }
    }
  }, walletController.getWalletByUserId)

  fastify.put('/wallets/:userId/deposit', {
    schema: {
      params: {
        type: 'object',
        properties: {
          userId: { type: 'number' }
        }
      },
      body: {
        type: 'object',
        required: ['amount'],
        properties: {
          amount: { type: 'number', minimum: 0.01 }
        }
      }
    }
  }, walletController.deposit)

  fastify.put('/wallets/:userId/withdraw', {
    schema: {
      params: {
        type: 'object',
        properties: {
          userId: { type: 'number' }
        }
      },
      body: {
        type: 'object',
        required: ['amount'],
        properties: {
          amount: { type: 'number', minimum: 0.01 }
        }
      }
    }
  }, walletController.withdraw)
}