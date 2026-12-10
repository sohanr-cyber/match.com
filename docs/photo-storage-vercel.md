# Profile photos on Vercel

Images remain private Cloudinary assets; MongoDB stores metadata only.

In the existing Vercel project, open Settings → Environment Variables. Set these server-only variables for Production using the account that holds the uploaded photos:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Alternatively set `CLOUDINARY_URL` using Cloudinary's connection string. Complete explicit credentials take precedence. Do not use `NEXT_PUBLIC_` prefixes, commit credentials, or change the existing login secret.

Redeploy after updating variables: existing deployments do not receive changes. Sign into production again if an old session is rejected. Test photo metadata and bytes as owner, admin and accepted match; unrelated visitors must still be denied. Missing storage configuration returns a controlled 503; an invalid session returns 401.
