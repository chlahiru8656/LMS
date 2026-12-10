const requiredInProduction = [
  'JWT_SECRET',
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME'
];

function validateEnvironment() {
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) return;

  for (const name of requiredInProduction) {
    if (!process.env[name]) {
      throw new Error(`Missing required production environment variable: ${name}`);
    }
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
}

module.exports = { validateEnvironment };
