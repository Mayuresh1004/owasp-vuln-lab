// config.js
// Shared, intentionally weak configuration for the lab.
module.exports = {
  PORT: process.env.PORT || 4000,
  // A02/A07: hardcoded, weak JWT signing secret committed to source.
  JWT_SECRET: 'super-secret-key',
  // A05: debug mode enabled by default.
  DEBUG: true,
};
