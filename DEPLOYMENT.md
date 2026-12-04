# Frontend deployment

## Local development

1. Copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`).
2. Set `VITE_API_BASE_URL` to the backend API origin used by your environment.
3. Install locked dependencies and start Vite:

```bash
npm ci
npm run dev
```

The frontend uses same-origin API requests when `VITE_API_BASE_URL` is empty. Configure a backend proxy in your local development environment if the API is hosted on a different origin.

## Production Docker build

Vite embeds `VITE_API_BASE_URL` into the static bundle at build time. Supply the API origin when building:

```bash
# PowerShell
$env:VITE_API_BASE_URL = "https://api.example.com"
docker compose -f docker-compose.frontend.yml up --build -d

# Bash
VITE_API_BASE_URL=https://api.example.com docker compose -f docker-compose.frontend.yml up --build -d
```

The service listens on port 80 inside the container and is exposed on port 8080 by default. Override `FRONTEND_PORT` to change the host port.

Nginx serves static assets with long-lived caching and falls back to `index.html` for client-side routes. The backend must allow the deployed frontend origin in its credentialed CORS configuration. Do not place secrets in Vite variables; all `VITE_*` values are public in the browser bundle.

## Image links

For Google Drive images, share the file with **Anyone with the link – Viewer**. The frontend normalizes common Drive sharing URLs and tries the thumbnail and direct image endpoints. Drive can still deny embedding or throttle hotlink requests; for guaranteed production delivery, move images to object storage or a dedicated image CDN and store the stable HTTPS asset URL in the menu/table record.
