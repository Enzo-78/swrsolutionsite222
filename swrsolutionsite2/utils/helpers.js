// Helper functions

function generateLicenseKey(productName) {
  const prefix = productName.replace(/[^A-Z]/gi, '').substring(0, 3).toUpperCase();
  const random1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const random2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const random3 = Math.floor(Math.random() * 9000 + 1000);
  return `SWR-${prefix}-${random1}-${random2}-${random3}`;
}

function calculateExpiration(period) {
  if (period === 'lifetime') return null;
  
  const exp = new Date();
  if (period === 'day') exp.setDate(exp.getDate() + 1);
  else if (period === 'week') exp.setDate(exp.getDate() + 7);
  else if (period === 'month') exp.setMonth(exp.getMonth() + 1);
  
  return exp.toISOString();
}

function formatCurrency(amount) {
  return `€${parseFloat(amount).toFixed(2)}`;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('fr-FR');
}

module.exports = {
  generateLicenseKey,
  calculateExpiration,
  formatCurrency,
  formatDate
};
