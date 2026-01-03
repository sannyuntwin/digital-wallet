const { query } = require('../config/database')

interface CreateWalletRequest {
  body: {
    userId: number;
  };
}

interface UserIdParams {
  params: {
    userId: number;
  };
}

interface DepositRequest {
  params: {
    userId: number;
  };
  body: {
    amount: number;
  };
}

interface WithdrawRequest {
  params: {
    userId: number;
  };
  body: {
    amount: number;
  };
}

const createWallet = async (request: CreateWalletRequest, reply: any) => {
  const { userId } = request.body

  try {
    // Check if wallet already exists
    const existingWallet = await query(
      'SELECT id FROM user_wallets WHERE user_id = $1',
      [userId]
    )

    if (existingWallet.rows.length > 0) {
      reply.code(400).send({
        success: false,
        error: 'Wallet already exists for this user'
      })
      return
    }

    const result = await query(
      'INSERT INTO user_wallets (user_id, balance) VALUES ($1, $2) RETURNING *',
      [userId, 0.00]
    )

    reply.code(201).send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    console.error('Create wallet error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to create wallet'
    })
  }
}

const getWalletByUserId = async (request: UserIdParams, reply: any) => {
  const { userId } = request.params

  try {
    const result = await query(
      'SELECT * FROM user_wallets WHERE user_id = $1',
      [userId]
    )

    if (result.rows.length === 0) {
      reply.code(404).send({
        success: false,
        error: 'Wallet not found for this user'
      })
      return
    }

    reply.send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    console.error('Get wallet error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to fetch wallet'
    })
  }
}

const deposit = async (request: DepositRequest, reply: any) => {
  const { userId } = request.params
  const { amount } = request.body

  try {
    // Start transaction
    await query('BEGIN')

    // Check current balance
    const walletResult = await query(
      'SELECT * FROM user_wallets WHERE user_id = $1 FOR UPDATE',
      [userId]
    )

    if (walletResult.rows.length === 0) {
      await query('ROLLBACK')
      reply.code(404).send({
        success: false,
        error: 'Wallet not found'
      })
      return
    }

    const currentBalance = parseFloat(walletResult.rows[0].balance)
    const newBalance = currentBalance + amount

    // Update balance
    const result = await query(
      'UPDATE user_wallets SET balance = $1 WHERE user_id = $2 RETURNING *',
      [newBalance, userId]
    )

    // Create transaction record
    await query(
      'INSERT INTO transactions (user_id, type, amount, description) VALUES ($1, $2, $3, $4)',
      [userId, 'deposit', amount, 'Wallet deposit']
    )

    // Commit transaction
    await query('COMMIT')

    reply.send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    await query('ROLLBACK')
    console.error('Deposit error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to process deposit'
    })
  }
}

const withdraw = async (request: WithdrawRequest, reply: any) => {
  const { userId } = request.params
  const { amount } = request.body

  try {
    // Start transaction
    await query('BEGIN')

    // Check current balance
    const walletResult = await query(
      'SELECT * FROM user_wallets WHERE user_id = $1 FOR UPDATE',
      [userId]
    )

    if (walletResult.rows.length === 0) {
      await query('ROLLBACK')
      reply.code(404).send({
        success: false,
        error: 'Wallet not found'
      })
      return
    }

    const currentBalance = parseFloat(walletResult.rows[0].balance)

    if (currentBalance < amount) {
      await query('ROLLBACK')
      reply.code(400).send({
        success: false,
        error: 'Insufficient funds'
      })
      return
    }

    const newBalance = currentBalance - amount

    // Update balance
    const result = await query(
      'UPDATE user_wallets SET balance = $1 WHERE user_id = $2 RETURNING *',
      [newBalance, userId]
    )

    // Create transaction record
    await query(
      'INSERT INTO transactions (user_id, type, amount, description) VALUES ($1, $2, $3, $4)',
      [userId, 'withdrawal', amount, 'Wallet withdrawal']
    )

    // Commit transaction
    await query('COMMIT')

    reply.send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    await query('ROLLBACK')
    console.error('Withdraw error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to process withdrawal'
    })
  }
}

module.exports = {
  createWallet,
  getWalletByUserId,
  deposit,
  withdraw
}