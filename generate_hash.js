const bcrypt = require('bcryptjs');

// Generate hash for Password123!
const password = 'Password123!';
const hash = bcrypt.hashSync(password, 12);

console.log('Password:', password);
console.log('Hash:', hash);

// Test verification
const isValid = bcrypt.compareSync(password, hash);
console.log('Verification test:', isValid);
