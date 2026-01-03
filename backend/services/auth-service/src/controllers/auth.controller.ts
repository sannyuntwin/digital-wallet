const { registerUser, loginUser } = require('../services/auth.service')

interface RegisterRequest {
  body: {
    email: string;
    password: string;
  };
}

interface LoginRequest {
  body: {
    email: string;
    password: string;
  };
}

const register = async (req: RegisterRequest, reply: any) => {
  const { email, password } = req.body
  const user = await registerUser(email, password)
  reply.send(user)
}

const login = async (req: LoginRequest, reply: any) => {
  const { email, password } = req.body
  const token = await loginUser(email, password)
  reply.send({ token })
}

module.exports = { register, login }
