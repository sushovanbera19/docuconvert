# DocuConvert (React Native + Web)
One Expo codebase -> Android, iOS and Web. Palette: #0D0D0D #00FF41 #007A1F #003B00 #0D0208.

## Run
1. `npm install`, then `npm run web` (browser) or `npm start` (scan QR with Expo Go)
2. Server: `cd server && npm install && node index.js` (install LibreOffice for Office/PDF conversion)
3. Set `API_URL` in `src/theme.js` (use your LAN IP on a physical phone).
Web production build: `npm run build:web` -> `dist/` (deploy to Netlify/Vercel).

## Features
Register/Login, 8 converters, free limit (3/day, 5 MB), Premium plans (unlimited, PDF->Word/Text/Excel, 100 MB), profile.

## Security and data handling
- The current sign-in and subscription flows are demos. Passwords are stored in plaintext in device `AsyncStorage`, and premium status is client-controlled. Do not use real accounts, passwords, or payment details. Replace these flows with a trusted authentication and billing provider before production.
- Conversion files are uploaded to the configured API server. The current server has no authentication, per-user authorization, rate limiting, or malware scanning. Do not upload sensitive documents. Deploy only behind HTTPS and add those controls before handling real user data.
- The server writes generated conversions under `server/out` and removes them after about ten minutes. This is best-effort cleanup, not a privacy guarantee. Keep this directory out of version control and configure storage lifecycle cleanup in any deployment.
- Keep API credentials and deployment secrets in environment variables or a secrets manager. Never commit `.env` files or private keys.

## Before production
- Implement server-backed authentication, password hashing, authorization, and trusted subscription validation.
- Restrict CORS to the deployed app origin, add request throttling and upload validation, and use private, short-lived download links over HTTPS.
- PDF->Word/Excel via LibreOffice is basic; use a commercial API for high fidelity.
