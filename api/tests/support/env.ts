process.env.NODE_ENV = 'test'

delete process.env.REDIS_URL

process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/test'

process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters'

process.env.INTERNAL_API_SECRET = 'test-internal-secret-with-32-characters'

process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64')

process.env.CORS_ORIGIN = 'http://localhost:3000'

process.env.ADMIN_EMAIL = 'admin@example.com'

process.env.ADMIN_PASSWORD_HASH = await Bun.password.hash('admin-password', {
  algorithm: 'bcrypt',
  cost: 4,
})

process.env.CDN_URL = 'https://cdn.example.com'

process.env.AWS_REGION = 'us-east-1'

process.env.S3_BUCKET = 'test-bucket'

// O Bun carrega o .env nos testes: sem isto eles usariam a chave real da IA.
delete process.env.AI_BASE_URL

delete process.env.AI_MODEL

delete process.env.AI_API_KEY

delete process.env.SITE_URL
