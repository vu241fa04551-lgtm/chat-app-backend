const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/firebase');
const { catchAsyncErrors } = require('../middleware/errorMiddleware');

/**
 * Generate JWT Token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * User Registration
 * POST /api/auth/register
 */
const register = catchAsyncErrors(async (req, res) => {
  const { username, email, password } = req.body;

  // Validate inputs
  if (!username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide username, email, and password'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters'
    });
  }

  try {
    // Check if user already exists
    const userQuery = await db.collection('users')
      .where('email', '==', email)
      .get();

    if (!userQuery.empty) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userRef = await db.collection('users').add({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      online: true,
      lastSeen: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Generate token
    const token = generateToken(userRef.id);

    console.log(`✅ User registered: ${username} (${userRef.id})`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          _id: userRef.id,
          username,
          email,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
        },
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user'
    });
  }
});

/**
 * User Login
 * POST /api/auth/login
 */
const login = catchAsyncErrors(async (req, res) => {
  const { email, password } = req.body;

  // Validate inputs
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password'
    });
  }

  try {
    // Find user by email
    const userQuery = await db.collection('users')
      .where('email', '==', email.toLowerCase().trim())
      .get();

    if (userQuery.empty) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const userDoc = userQuery.docs[0];
    const userData = userDoc.data();

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, userData.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update online status
    await userDoc.ref.update({
      online: true,
      lastSeen: new Date().toISOString()
    });

    // Generate token
    const token = generateToken(userDoc.id);

    console.log(`✅ User logged in: ${userData.username} (${userDoc.id})`);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          _id: userDoc.id,
          username: userData.username,
          email: userData.email,
          avatar: userData.avatar,
          online: true
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in'
    });
  }
});

/**
 * Get Current User Profile
 * GET /api/auth/me
 */
const getProfile = catchAsyncErrors(async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.id).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userData = userDoc.data();

    res.status(200).json({
      success: true,
      data: {
        user: {
          _id: userDoc.id,
          username: userData.username,
          email: userData.email,
          avatar: userData.avatar,
          online: userData.online,
          lastSeen: userData.lastSeen,
          createdAt: userData.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
});

/**
 * Logout (Frontend just needs to delete token)
 * POST /api/auth/logout
 */
const logout = catchAsyncErrors(async (req, res) => {
  try {
    // Update user offline status
    await db.collection('users').doc(req.user.id).update({
      online: false,
      lastSeen: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging out'
    });
  }
});

module.exports = {
  register,
  login,
  getProfile,
  logout
};
