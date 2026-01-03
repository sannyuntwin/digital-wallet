const { register, login } = require('../controllers/auth.controller')

interface FastifyInstance {
  post: (path: string, handler?: any) => void;
}

module.exports = async function (app: FastifyInstance) {
  app.post('/auth/register', register)
  app.post('/auth/login', login)
}
