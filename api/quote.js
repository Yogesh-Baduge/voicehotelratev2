const { calculateQuote } = require('../lib/pricing');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const input = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    return res.status(200).json(calculateQuote(input));
  } catch (error) {
    return res.status(400).json({ error: error.message || 'Unable to calculate quote.' });
  }
};
