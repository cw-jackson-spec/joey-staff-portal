# Joey Smallerz Staff Portal — Setup Guide

This guide walks you through deploying the portal step by step. No coding experience needed — just follow each step in order. Total time: about 30–45 minutes.

---

## What You're Setting Up

- **Supabase** — Free. Stores your staff accounts, passwords, announcements, LOA requests, ban/watch lists.
- **Vercel** — Free. Hosts the website so staff can access it online.
- **GitHub** — Free. Connects your code to Vercel for easy updates.

---

## STEP 1 — Create a Supabase Account & Project

1. Go to **https://supabase.com** → click **Start your project** → sign up (free)
2. Click **New Project**
   - Name: `joey-staff-portal`
   - Set a strong database password (save it somewhere safe — you won't need it often)
   - Region: **US East** (or closest to you)
   - Click **Create new project** and wait ~2 minutes for it to spin up

3. Once ready, in the left sidebar click **Project Settings** → **API**
4. Copy these two values (you'll need them soon):
   - **Project URL** (looks like: `https://abcdefgh.supabase.co`)
   - **anon / public key** (long string starting with `eyJ...`)

---

## STEP 2 — Set Up the Database

1. In Supabase, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase_setup.sql` from the portal files
4. Copy the ENTIRE contents and paste it into the SQL editor
5. Click **Run** (or press Ctrl+Enter)
6. You should see "Success. No rows returned" — that means it worked!

---

## STEP 3 — Configure Email (for password resets)

1. In Supabase left sidebar → **Authentication** → **Email Templates**
2. The default Supabase email templates work fine. Staff will receive password reset emails automatically.
3. In **Authentication** → **URL Configuration**, set:
   - **Site URL**: `https://YOUR-APP-NAME.vercel.app` (you'll get this URL in Step 6 — come back to update it)
   - **Redirect URLs**: Add `https://YOUR-APP-NAME.vercel.app/reset-password`

---

## STEP 4 — Create a GitHub Account & Upload the Code

1. Go to **https://github.com** → sign up (free)
2. Click **New repository** (the green button)
   - Name: `joey-staff-portal`
   - Leave everything else as default
   - Click **Create repository**

3. On the next page, click **uploading an existing file**
4. Drag and drop ALL the portal files into the upload area
   - Make sure to include all files AND folders (src, etc.)
5. Click **Commit changes**

> **Note**: Don't upload the `.env` file (it has secrets). The `.env.example` file is fine to upload.

---

## STEP 5 — Deploy to Vercel

1. Go to **https://vercel.com** → sign up with your GitHub account (free)
2. Click **Add New** → **Project**
3. Find your `joey-staff-portal` repository and click **Import**
4. On the configuration screen:
   - Framework: Vite (should auto-detect)
   - Root Directory: leave blank (or `./`)
5. Click **Environment Variables** section and add these:
   - **Name**: `VITE_SUPABASE_URL` | **Value**: your Supabase Project URL from Step 1
   - **Name**: `VITE_SUPABASE_ANON_KEY` | **Value**: your anon key from Step 1
6. Click **Deploy**
7. Wait ~2 minutes. Vercel will give you a URL like: `https://joey-staff-portal.vercel.app`

---

## STEP 6 — Update Supabase with your Vercel URL

1. Go back to Supabase → **Authentication** → **URL Configuration**
2. Set **Site URL** to your Vercel URL (e.g. `https://joey-staff-portal.vercel.app`)
3. Add **Redirect URL**: `https://joey-staff-portal.vercel.app/reset-password`
4. Click **Save**

---

## STEP 7 — Create Your First Admin Account (Your Account)

1. In Supabase, go to **Authentication** → **Users** → **Add user**
2. Enter your email and a temporary password → click **Create user**
3. Go to **SQL Editor** and run this (replace with your actual user ID shown in the Users list):

```sql
-- First find your user ID in Authentication > Users, then run:
UPDATE staff_profiles 
SET role = 'super_admin', display_name = 'Your Name Here'
WHERE email = 'your@email.com';
```

4. Open your portal URL, sign in with the email/password you just created
5. Go to **Admin Panel** → you can now create accounts for all your staff!

---

## STEP 8 — Add Your Staff

For each moderator/admin:

1. Log into the portal as admin
2. Go to **Admin Panel** → click **Add Staff Member**
3. Enter their display name, email, and role
4. They'll receive a signup confirmation email from Supabase
5. They click the link, then use **Forgot Password** to set their own password

> **Tip**: Set their role correctly from the start — it controls what they can see.

---

## STEP 9 — Make Your Google Sheets Accessible (for Roster)

For the roster to display in the portal, your Google Sheets need to be set to "Anyone with the link can view":

1. Open each sheet (Staff Roster, Admin Roster)
2. Click **Share** → **Change to anyone with the link** → **Viewer**
3. Click **Done**

The portal will then embed them live — any edits you make in Sheets appear in the portal automatically.

---

## HOW TO ADD/UPDATE STAFF IN THE FUTURE

### Adding a new mod:
- Use Admin Panel → Add Staff Member (creates login)
- OR: They fill out the Google Onboarding Form (links to your existing form)
- Manually add them to the Staff Google Sheet

### Approving a LOA:
1. Staff submits LOA through the portal
2. You (admin) see the notification badge on "Leave of Absence" in the nav
3. Click it → Review Requests tab → Approve or Deny
4. Update the staff member's status in the Google Sheet manually

### Banning someone:
1. Any mod can go to Trackers → Ban List → Add Entry
2. Fill in username, platform, reason
3. Entry is immediately visible to all staff

### Posting an announcement:
1. Log in as admin
2. Dashboard → "Post Announcement" button
3. Choose Normal / Important / Urgent (Urgent auto-pins to top)

---

## MAKING UPDATES TO THE PORTAL

If you need to change anything later:
1. Edit the file in GitHub (click the file → pencil icon)
2. Commit the change
3. Vercel automatically rebuilds and deploys in ~2 minutes

---

## ROLE PERMISSIONS SUMMARY

| Feature | Mod | Lead Mod | Admin | Super Admin |
|---------|-----|----------|-------|-------------|
| Dashboard & Announcements | ✓ | ✓ | ✓ | ✓ |
| Mod Resources | ✓ | ✓ | ✓ | ✓ |
| Staff Roster (basic) | ✓ | ✓ | ✓ | ✓ |
| Calendar | ✓ | ✓ | ✓ | ✓ |
| Ban/Watch List | ✓ | ✓ | ✓ | ✓ |
| LOA (submit) | ✓ | ✓ | ✓ | ✓ |
| Lead Mod Resources | — | ✓ | ✓ | ✓ |
| Admin Roster tab | — | — | ✓ | ✓ |
| LOA Approvals | — | — | ✓ | ✓ |
| Admin Panel | — | — | ✓ | ✓ |
| Create/deactivate accounts | — | — | ✓ | ✓ |
| Post announcements | — | — | ✓ | ✓ |

---

## TROUBLESHOOTING

**"Invalid login credentials"** → Double-check email/password. Use "Forgot Password" to reset.

**Roster not showing** → Make sure the Google Sheet sharing is set to "Anyone with the link can view."

**Portal shows blank page** → Check that your Supabase URL and anon key are correct in Vercel Environment Variables. Redeploy after updating.

**Staff member can't log in** → Check Admin Panel that their account shows "Active." If inactive, click the reactivate button.

**Password reset email not arriving** → Check spam/junk folder. Email comes from noreply@mail.app.supabase.io.

---

## SUPPORT

Need help? The portal code is in your GitHub repo. Share it with a developer if you need custom changes.
