module.exports = function handler(req, res) {
  return res.status(200).json({ status: 'ok', service: 'Hotel Voice Price Calculator', platform: 'Vercel' });
};
