const { db } = require('../config/firebase');
const { catchAsyncErrors } = require('../middleware/errorMiddleware');

/**
 * Create or login a user
 * POST /api/users
 * 
 * Request body:
 * {
 *   "username": "john_doe"
 * }
 * 
 * Response: User object with ID
 */
const createOrLoginUser = catchAsyncErrors(async (req, res) => {
  const { username } = req.body;

  // Validate username
  if (!username || username.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Username is required',
    });
  }

  try {
    const trimmedUsername = username.trim();
    
    // Try to find existing user
    const snapshot = await db.collection('users').where('username', '==', trimmedUsername).get();

    if (!snapshot.empty) {
      const userDoc = snapshot.docs[0];
      const userData = userDoc.data();
      console.log(`✅ User logged in: ${userData.username} (${userDoc.id})`);
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        user: {
          _id: userDoc.id,
          username: userData.username,
          createdAt: userData.createdAt,
        },
      });
    }

    // Create new user if doesn't exist
    const newUserRef = await db.collection('users').add({
      username: trimmedUsername,
      createdAt: new Date().toISOString(),
    });

    console.log(`✅ User created: ${trimmedUsername} (${newUserRef.id})`);
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        _id: newUserRef.id,
        username: trimmedUsername,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('❌ Error creating/login user:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error creating/logging in user',
    });
  }
});

/**
 * Get all users
 * GET /api/users
 * 
 * Response: Array of user objects
 */
const getAllUsers = catchAsyncErrors(async (req, res) => {
  try {
    const snapshot = await db.collection('users').orderBy('createdAt', 'desc').get();
    
    const users = [];
    snapshot.forEach((doc) => {
      users.push({
        _id: doc.id,
        username: doc.data().username,
        createdAt: doc.data().createdAt,
      });
    });

    console.log(`✅ Fetched ${users.length} users`);
    res.status(200).json({
      success: true,
      message: `Found ${users.length} users`,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('❌ Error fetching users:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error fetching users',
    });
  }
});

/**
 * Get a specific user by ID
 * GET /api/users/:id
 */
const getUserById = catchAsyncErrors(async (req, res) => {
  try {
    const { id } = req.params;
    const userDoc = await db.collection('users').doc(id).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();
    res.status(200).json({
      success: true,
      user: {
        _id: userDoc.id,
        username: userData.username,
        createdAt: userData.createdAt,
      },
    });
  } catch (error) {
    console.error('❌ Error fetching user:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error fetching user',
    });
  }
});

module.exports = {
  createOrLoginUser,
  getAllUsers,
  getUserById,
};
