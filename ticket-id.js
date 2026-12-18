const crypto = require('node:crypto');

function generateUniqueTicketId(usedIds, generator = () => `tkt_${crypto.randomBytes(5).toString('hex')}`) {
  const used = new Set(usedIds);
  let candidate;
  do {
    candidate = generator();
  } while (used.has(candidate));
  return candidate;
}

module.exports = { generateUniqueTicketId };