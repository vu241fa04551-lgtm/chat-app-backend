const CryptoJS = require('crypto-js');

/**
 * Encryption Utility for Chat Messages
 * Uses AES encryption with a secret key from .env
 * 
 * WARNING: This is basic encryption suitable for learning purposes only.
 * For production, use proper encryption libraries and key management.
 */

// Get encryption key from environment variable
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-secret-key-123';

if (!process.env.ENCRYPTION_KEY) {
  console.warn('⚠️  WARNING: ENCRYPTION_KEY not found in .env. Using default key.');
  console.warn('   For production, add ENCRYPTION_KEY=your_secret_key to .env');
}

/**
 * Encrypt a message
 * @param {string} message - The message to encrypt
 * @returns {string} - Encrypted message
 */
const encryptMessage = (message) => {
  try {
    if (!message) return '';
    const encrypted = CryptoJS.AES.encrypt(message, ENCRYPTION_KEY).toString();
    return encrypted;
  } catch (error) {
    console.error('❌ Encryption error:', error.message);
    throw new Error('Failed to encrypt message');
  }
};

/**
 * Decrypt a message
 * @param {string} encryptedMessage - The encrypted message
 * @returns {string} - Decrypted message
 */
const decryptMessage = (encryptedMessage) => {
  try {
    if (!encryptedMessage) return '';
    const decrypted = CryptoJS.AES.decrypt(encryptedMessage, ENCRYPTION_KEY).toString(
      CryptoJS.enc.Utf8
    );
    return decrypted;
  } catch (error) {
    console.error('❌ Decryption error:', error.message);
    throw new Error('Failed to decrypt message');
  }
};

module.exports = {
  encryptMessage,
  decryptMessage,
};
