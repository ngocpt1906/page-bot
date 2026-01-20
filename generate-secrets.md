# Generating JWT_SECRET and API_KEY

These are **secret keys that you need to generate yourself**. They are not values you find anywhere - you create them for security.

## Quick Method (Any Random String)

You can use any random string. For example:

```env
JWT_SECRET=my_super_secret_jwt_key_12345
API_KEY=my_api_key_for_telegram_bot_67890
```

## Secure Method (Recommended)

### Option 1: Using Node.js

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run this twice to generate two different values:
- First run → use for `JWT_SECRET`
- Second run → use for `API_KEY`

### Option 2: Using OpenSSL (if installed)

```bash
# Generate JWT_SECRET
openssl rand -hex 32

# Generate API_KEY
openssl rand -hex 32
```

### Option 3: Online Generator

Visit: https://randomkeygen.com/
- Use "CodeIgniter Encryption Keys" for JWT_SECRET
- Use another one for API_KEY

### Option 4: Manual Random String

Just type any long random string:
- At least 32 characters recommended
- Mix of letters, numbers, and symbols
- Example: `aB3$kL9@mN2#pQ7&rT5*wX1!zY4%`

## What They're Used For

- **JWT_SECRET**: Used to sign and verify JWT tokens for admin dashboard authentication
- **API_KEY**: Used by the telegram bot to authenticate with the backend API when creating posts

## Important Notes

1. **Keep them secret** - Don't commit them to git
2. **Use different values** - Don't use the same value for both
3. **Make them long** - At least 32 characters for security
4. **Change them in production** - Use strong, randomly generated values

## Example .env

```env
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
API_KEY=z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4j3i2h1g0f9e8d7c6b5a4
```
