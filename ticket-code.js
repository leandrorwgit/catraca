const crypto = require('node:crypto');

function generateUniqueCode(usedCodes, generator = () => crypto.randomBytes(4).toString('hex').toUpperCase()) {
  const used = new Set(usedCodes);
  let candidate;
  do {
    candidate = generator();
  } while (used.has(candidate));
  return candidate;
}

module.exports = { generateUniqueCode };