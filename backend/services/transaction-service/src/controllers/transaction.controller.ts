const { query } = require('../config/database')

interface CreateTransactionRequest {
  body: {
    userId: number;
    type: 'deposit' | 'withdrawal' | 'transfer';
    amount: number;
    description?: string;
  };
}

interface UserIdParams {
  params: {
    userId: number;
  };
}

interface TransactionIdParams {
  params: {
    transactionId: number;
  };
}

const createTransaction = async (request: CreateTransactionRequest, reply: any) => {
  const { userId, type, amount, description } = request.body

  try {
    const result = await query(
      'INSERT INTO transactions (user_id, type, amount, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, type, amount, description]
    )

    reply.code(201).send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    console.error('Create transaction error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to create transaction'
    })
  }
}

const getUserTransactions = async (request: UserIdParams, reply: any) => {
  const { userId } = request.params

  try {
    const result = await query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    )

    reply.send({
      success: true,
      data: result.rows
    })
  } catch (error) {
    console.error('Get user transactions error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to fetch transactions'
    })
  }
}

const getTransactionById = async (request: TransactionIdParams, reply: any) => {
  const { transactionId } = request.params

  try {
    const result = await query(
      'SELECT * FROM transactions WHERE id = $1',
      [transactionId]
    )

    if (result.rows.length === 0) {
      reply.code(404).send({
        success: false,
        error: 'Transaction not found'
      })
      return
    }

    reply.send({
      success: true,
      data: result.rows[0]
    })
  } catch (error) {
    console.error('Get transaction by id error:', error)
    reply.code(500).send({
      success: false,
      error: 'Failed to fetch transaction'
    })
  }
}

module.exports = {
  createTransaction,
  getUserTransactions,
  getTransactionById
}