const admin = require('firebase-admin');
const path = require('path');

/**
 * Initialize Firebase Admin SDK
 * Load serviceAccountKey.json from project root
 */
const serviceAccountPath = path.join(__dirname, '../../serviceAccountKey.json');

try {
  const serviceAccount = require(serviceAccountPath);
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  
  console.log('✅ Firebase Connected');
} catch (error) {
  console.error('❌ ERROR: Failed to initialize Firebase');
  console.error('   Make sure serviceAccountKey.json exists in project root');
  console.error('   Error:', error.message);
  process.exit(1);
}

// Get Firestore database instance
const db = admin.firestore();

module.exports = { admin, db };
