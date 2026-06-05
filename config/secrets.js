// VULN-009: Секреты захардкожены в исходном коде
module.exports = {
  JWT_SECRET: 'nexus123',
  ADMIN_API_KEY: 'sk_live_nexus_admin_2024',
  DB_ENCRYPTION_KEY: 'weakkey123',
  SESSION_SECRET: 'session_secret_not_random'
};
