const isValidPartnerPurchase = payload => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const { buyerEmail, cardNumber } = payload;
  const validEmail = typeof buyerEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail);
  const validCard = typeof cardNumber === 'string' && /^\d{16}$/.test(cardNumber);
  return validEmail && validCard;
};

module.exports = { isValidPartnerPurchase };
