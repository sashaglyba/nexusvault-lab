// FIXED: Секреты из переменных окружения
const crypto = require('crypto');

function getSecret(name, fallback) {
  const value = process.env[name];
  if (value) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required env: ${name}`);
  }
  return fallback || crypto.randomBytes(32).toString('hex');
}

module.exports = {
  JWT_SECRET: getSecret('JWT_SECRET', 'dev_jwt_secret_change_in_production_32chars!'),
  SESSION_SECRET: getSecret('SESSION_SECRET', 'dev_session_secret_change_me!'),
  ADMIN_API_KEY: getSecret('ADMIN_API_KEY', 'dev_admin_key_not_for_production')
};
