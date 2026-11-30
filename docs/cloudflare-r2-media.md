# Product media on Cloudflare R2

Product photos, card images, and turntable videos are stored in Cloudflare R2.
The database stays on Supabase. If the `R2_*` settings are missing, the site
falls back to Supabase Storage, so nothing breaks before R2 is set up.

The code is in `app/lib/maris-database/media-storage.js`. R2 uses one bucket.
The old Supabase bucket name becomes the first folder of each file's path:

```
maris-media/
  product-images/products/sr-0084/cover.jpg
  product-images/products/sr-0084/gallery/r-0084-white-gold-1.webp
  product-images/site/maris-packaging.webp
  product-videos/products/sr-0084/turntable.mp4
```

## 1. Create the bucket (Cloudflare dashboard)

1. Go to **R2 Object Storage**, then **Create bucket**. Name it `maris-media` and leave the location on Automatic.
2. Open the bucket, then **Settings**, then **Public access**:
   - **Custom Domain** (recommended): connect something like `media.marisjewelry.com`. The domain must be on Cloudflare DNS. Files are then served through Cloudflare's CDN.
   - **r2.dev subdomain**: fine for a quick test. Cloudflare rate-limits it and does not recommend it for production.
3. Still under **Settings**, go to **CORS policy** and paste the policy below. The admin page uploads straight from the browser, so this step is required.

```json
[
  {
    "AllowedOrigins": ["https://www.marisjewelry.com", "https://marisjewelry.com", "http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type", "Cache-Control"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Change the origins to the domains the site actually runs on. Add the Vercel preview URL too if you test uploads there.

## 2. Create an API token

Go to **R2 Object Storage**, then **Manage API tokens**, then **Create API token**:

- Permission: **Object Read & Write**
- Scope: only the `maris-media` bucket

Write down the **Access Key ID** and **Secret Access Key**. Cloudflare shows the secret only once. The Account ID is shown on the R2 overview page.

## 3. Settings

Add these to `.env.local` and to Vercel (Project, then Settings, then Environment Variables):

```
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=maris-media
NEXT_PUBLIC_MEDIA_BASE_URL=https://media.marisjewelry.com
```

- `NEXT_PUBLIC_MEDIA_BASE_URL` is the public address of the bucket: the custom domain, or the `https://pub-….r2.dev` URL. It has no trailing slash.
- Next.js builds this value into the CSP and the image settings, so **redeploy after you change it**.
- `R2_SECRET_ACCESS_KEY` is server-only. Never give it a `NEXT_PUBLIC_` prefix.

## 4. Move the existing files

Supabase must be serving again first (not restricted), because the files are read through its API.

```
npm run media:to-r2                     # report: how many files and MB
npm run media:to-r2 -- --apply          # copy to R2, then point rows at R2
```

- `--apply` resumes safely if run again. It skips files that R2 already has at the same size.
- A row is moved to its R2 URL only after the file is confirmed in R2. Any `?v=` stays on the URL.
- Check the shop and the admin pages. Images and turntables should now load from `NEXT_PUBLIC_MEDIA_BASE_URL`.

When everything works on R2, free up Supabase:

```
npm run media:to-r2 -- --purge-supabase
```

This refuses to run while any row still points at Supabase. It deletes only Supabase files that R2 already holds at the same size. It also deletes files that were already set aside in `_orphaned/`. **Deleted files cannot be recovered from Supabase.**

## Cleaning up later

`npm run media:orphans` now sweeps R2 when R2 is configured. It moves unused files to `_orphaned/<run>/` in the bucket, where they can be deleted from the Cloudflare dashboard.
