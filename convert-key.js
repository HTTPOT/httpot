// Quick converter for Phantom wallet private key to base64
// Usage: node convert-key.js

// PASTE YOUR PHANTOM PRIVATE KEY ARRAY HERE:
// Replace the example below with your actual key from Phantom
const privateKeyArray = [1, 2, 3, 4, 5]; // <-- REPLACE THIS ENTIRE ARRAY

// Convert to base64
const buffer = Buffer.from(privateKeyArray);
const base64Key = buffer.toString('base64');

console.log('\n================================================================================');
console.log('✅ CONVERTED PRIVATE KEY (Base64 format):');
console.log('================================================================================');
console.log(base64Key);
console.log('================================================================================');
console.log('\nCopy the above base64 string and add it to your Replit Secrets as:');
console.log('JACKPOT_POOL_SECRET_KEY');
console.log('================================================================================\n');

// Verify the size
console.log(`Key size: ${buffer.length} bytes (should be 64)`);
if (buffer.length !== 64) {
  console.error('❌ ERROR: Key must be exactly 64 bytes!');
} else {
  console.log('✅ Key size is correct!');
}
