# pgonline — Student Accommodation Discovery Platform

**Tagline:** *Find your space. Start your journey.*  
**Serving:** Students around Girijananda Chowdhury University (GCU), Guwahati and Assam Don Bosco University (ADBU), Azara.

## Features
- **Public Discovery:** Homepage (`/`), `/boys-pg`, `/girls-pg`, individual SEO pages (`/pg/[slug]`), `/about`, `/contact`, `/privacy`, `/terms`.
- **Two Strict Categories:** `Boys PG` and `Girls PG` (hostels included under the relevant category). Zero public monthly rent/pricing displayed.
- **Live Availability Indicators:** `Available`, `Limited seats`, `Full`, or `Availability to be confirmed` with automatic last-updated dates.
- **No-Account Student Enquiry System:** Validated student enquiries saved in Supabase via `submit_student_enquiry` RPC, returning a unique `PG9-YYMM-XXXX` Enquiry ID plus dynamic WhatsApp integration.
- **Private Admin Dashboard (`/admin`):** Secured by Supabase Auth + `public.admin_users` allowlist + PostgreSQL RLS. Supports property CRUD, multi-image uploads to Supabase Storage, room-type & fast seat availability updates, enquiry management, Plan A (`₹3,499/yr`) & Plan B (`₹1,000/admission`) tracking, contact inbox, and live site settings.
- **SEO & Performance:** Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, canonical URLs, JSON-LD structured data, and `next/image` optimization.

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Verify types, tests, and production build:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

## Supabase Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and execute `supabase/migrations/001_initial_schema.sql`.
3. Create your first admin user in **Authentication -> Users -> Add user**, copy the User UID, and run:
   ```sql
   INSERT INTO public.admin_users (user_id, email, full_name)
   VALUES ('YOUR_USER_UID', 'admin@yourdomain.com', 'pgonline Admin');
   ```
4. Sign in at `/admin/login`.
