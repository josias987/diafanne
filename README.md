# Diafanee Web

Responsive Diafanee information site built with React, TypeScript, and Vite. Supabase CLI configuration is included for versioned SQL migrations.

## Start the site

    npm install
    npm run dev

## Publish a prototype with Netlify

Connect the GitHub repository in Netlify. The `netlify.toml` file sets the build command (`npm run build`), output folder (`dist`), and SPA fallback for routes such as `/admin`.

Set these build environment variables in Netlify, using the values from your local `.env.local` file:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Do not commit `.env.local` or put a Supabase secret/service-role key in the frontend. Once Netlify provides the site URL, add it to Supabase Authentication → URL Configuration as the Site URL and allowed redirect URL.

## Supabase setup

Copy .env.example to .env.local, then add the project's publishable key from Supabase Dashboard → Connect. The project URL is already filled in.

Use only the publishable key in this Vite app. Never put a Supabase secret key or service-role key in a VITE_ variable or browser code.

The Supabase CLI is a local development dependency. Create schema changes as migrations under supabase/migrations:

    npx supabase migration new create_catalog

The product CMS, homepage editor, and social/catalog migrations through `20261212000300_add_social_links_and_featured_products.sql` have been applied to Diafanee. The newest product showcase updates the product order and uses the latest image crops.

### Apply the latest catalog update to Diafanee

The Supabase CLI is already linked to project `lkrxwjfegnbedvpocgen` (Diafanee). From this project folder, preview and apply the pending migration:

    npx supabase db push --dry-run --remote
    npx supabase db push --remote

Confirm the dry run targets Diafanee (`lkrxwjfegnbedvpocgen`) and lists only `20261212000400_reorder_showcase_products.sql`. It puts DiaReshape Body and DiaExo Restore first and points them to their newer individual crops. Do not send database passwords or secret keys in chat.

### Enable the client's account

1. Create the client account in Supabase Dashboard → Authentication → Users. There is no public sign-up form in the CMS.
2. Copy the account's UUID, then run this statement in Supabase Dashboard → SQL Editor, replacing the placeholder:

   ```sql
   insert into public.site_admins (user_id)
   values ('<CLIENT_AUTH_USER_UUID>');
   ```

3. Open `http://localhost:5173/admin` and sign in with that account.

The public site shows only published products and visible homepage sections. From **Página principal**, an approved admin can edit section content, add preset sections, change their order and visibility, and edit brand/contact information. Product images are public for display, while uploads and changes require an approved admin.
