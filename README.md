# Upliving website

React + Vite site for Upliving Care and Community Services, with an online booking form and a staff admin dashboard backed by [Supabase](https://supabase.com).

- **Website**: `/` – services, booking form (`#booking`), FAQ, chat helper
- **Admin**: `/#/admin` – sign in to see and manage every booking request (also linked as "Staff login" in the footer)

## Setup

1. **Create a Supabase project** at supabase.com.
2. **Create the database**: in the dashboard open *SQL Editor → New query*, paste all of [`supabase/schema.sql`](supabase/schema.sql) and click *Run*.
3. **Create a staff login**: *Authentication → Users → Add user* (email + password, tick *Auto confirm*).
4. **Make that user an admin** (SQL Editor):
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'staff@example.com';
   ```
5. **Turn off public sign-ups** (recommended): *Authentication → Sign In / Providers → Allow new users to sign up* → off. Admin access already requires step 4, but this keeps stray accounts out.
6. **Connect the site**: copy `.env.example` to `.env` and fill in the project URL and publishable (or anon) key from *Project Settings → API*.
7. Run it:
   ```sh
   npm install
   npm run dev
   ```

## How the data is protected

- Visitors cannot read or write the `bookings` table directly. The booking form calls the `submit_booking()` database function, which validates the request, limits each phone number to 5 requests an hour, and returns a reference number.
- Only users listed in `admin_users` can read, update (status and internal notes only) or delete bookings, enforced by Row Level Security.
- The anon key in `.env` is designed to be public. **Never** put the `service_role` key in the frontend.

## Admin features

- Summary: total requests, new requests awaiting contact, confirmed upcoming, last 7 days
- Alert when new requests have waited more than 24 hours
- "Coming up" list for the next 14 days, most-requested services, status pipeline
- Searchable, filterable booking table; click a row to see full details, call/email links, change status, and add internal notes
- Live updates (Supabase Realtime) and CSV export

## Photos

Original photos live in `src/assets/photos/`. The website uses small compressed WebP copies in `src/assets/photos/web/`, made by `npm run images`.

To swap a photo: put the new original in `src/assets/photos/`, update its file name in `scripts/optimize-images.mjs`, run `npm run images`, then update its `alt` text in `src/data/images.js`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build to `dist/` (deploy to Netlify, Vercel, etc. — set the two `VITE_SUPABASE_*` variables there too) |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint with oxlint |
| `npm run images` | Resize and compress the photos for the website |
