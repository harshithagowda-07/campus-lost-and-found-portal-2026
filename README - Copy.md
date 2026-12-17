# Campus Lost & Found Portal

A privacy-first university Lost & Found web application built with React, TypeScript, Tailwind CSS, Supabase (Auth, PostgreSQL with Row Level Security, Private Storage), and ready for Vercel deployment.

## Key Features

- **Role-Separated Authentication**:
  - **Student & Staff Login/Registration** (`/login`, `/register`) with Name, Email, Password, and explicit **Student / Staff** role selection.
  - **Admin** never appears as a selectable role in normal login or signup.
  - **Separate Secure Admin Login** (`/admin/login`) restricted strictly to Administrator accounts.
- **Role-Separated Dashboards**:
  - **Student Dashboard** (`/student/dashboard`) and **Staff Dashboard** (`/staff/dashboard`) present only two primary actions: **Report Lost Item** and **Report Found Item**, plus a private list of the user's own submissions and statuses.
  - **Admin Console** (`/admin`) is accessible exclusively to Admin accounts.
- **Mandatory Item Photo & Validation**:
  - Every Lost and Found report requires Item Name, Category, Item Description, Location, Date, and an uploaded Item Photo (enforced in Zod, React Hook Form, PostgreSQL CHECK constraints, and RLS).
- **Strict Privacy & Database RLS**:
  - Students cannot view other students' reports.
  - Staff cannot view other staff members' or students' reports.
  - Private `item-images` Supabase Storage bucket serves photos via time-limited signed URLs restricted to the uploader and Admin.
- **Admin Verification, Comparison & Handover Workflow**:
  - Admin views all Lost and Found reports with Submitter Name, Submitter Email, Item Photo, Item Description, Date, Location, and Status.
  - Admin compares Lost & Found reports side-by-side (`/admin/compare`), updates statuses (`Pending`, `Verified`, `Matched`, `Returned`), verifies the actual owner, and completes the physical handover process.

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy your **Project URL** and **anon public key** (never use or expose the `service_role` key in frontend code).
3. Set environment variables in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   VITE_CAMPUS_NAME=Central University
   ```
4. In the Supabase **SQL Editor**, run `supabase/setup_complete.sql` (or run the files in `supabase/migrations/` in chronological order).
5. Provision an Administrator account:
   - Create a user in Supabase Auth (or register via `/register`), then run in SQL Editor:
     ```sql
     UPDATE public.profiles
     SET role = 'admin'
     WHERE email = 'admin@campus.edu';
     ```

## Production Deployment (Vercel)

1. Push this project to GitHub/GitLab or deploy directly with the Vercel CLI (`vercel --prod`).
2. `vercel.json` is preconfigured with Vite build settings, SPA routing rewrites, and security headers.
3. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_CAMPUS_NAME` under **Vercel Project Settings → Environment Variables**.
4. In Supabase **Authentication → URL Configuration**, add your Vercel deployment URL to **Site URL** and **Redirect URLs**.

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
```
