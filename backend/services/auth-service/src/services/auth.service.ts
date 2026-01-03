const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { query } = require('../config/database')

const registerUser = async (email, password) => {
  // Input validation
  if (!email || !password) {
    throw new Error('Email and password are required')
  }
  
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long')
  }

  try {
    // Check if user already exists
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email])
    if (existingUser.rows.length > 0) {
      throw new Error('User already exists with this email')
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10)
    
    // Insert user into database
    const result = await query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hashed]
    )
    
    const user = result.rows[0]
    return { id: user.id, email: user.email }
  } catch (error) {
    if (error.message.includes('User already exists')) {
      throw error
    }
    console.error('Registration error:', error)
    throw new Error('Failed to register user')
  }
}

const loginUser = async (email, password) => {
  // Input validation
  if (!email || !password) {
    throw new Error('Email and password are required')
  }

  try {
    // Find user by email
    const result = await query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email]
    )
    
    if (result.rows.length === 0) {
      throw new Error('User not found')
    }

    const user = result.rows[0]
    
    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      throw new Error('Invalid password')
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '24h' }
    )
    
    return token
  } catch (error) {
    if (error.message === 'User not found' || error.message === 'Invalid password') {
      throw error
    }
    console.error('Login error:', error)
    throw new Error('Failed to login')
  }
}

const getUserById = async (userId) => {
  try {
    const result = await query(
      'SELECT id, email, created_at FROM users WHERE id = $1',
      [userId]
    )
    
    if (result.rows.length === 0) {
      return null
    }
    
    return result.rows[0]
  } catch (error) {
    console.error('Get user error:', error)
    throw new Error('Failed to fetch user')
  }
}

module.exports = { registerUser, loginUser, getUserById }
