const labels = Object.freeze({
  pending: 'pendente',
  confirmed: 'confirmado',
  declined: 'recusado',
  cancelled: 'cancelado',
  refunded: 'estornado'
});

function ticketStatusLabel(status) {
  return labels[status] || status;
}

module.exports = { ticketStatusLabel };