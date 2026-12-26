# A 2 PUBLIC SCHOOL - School Website Automation System

A complete school website + automation system for **A 2 PUBLIC SCHOOL**,
Raja Bazaar, Bailey Road, Patna-800014, Bihar.
Phone / WhatsApp: 6206919573 · Email: a2publicschoolpatna@gmail.com · Principal: Mr. Arvind Sir

Classes: **Nursery, KG, Class 1 to Class 5 only.**

## Features

**Public website** - Home, About, Online Admission, Fee Structure, Notice Board,
Results, Gallery & Events, Contact. English theme, mobile-first, navy-green
gradient design with gold accents.

**Online Admission** - Form with student name, class, date of birth, parent name,
mobile, parent email and address. On submit a unique Application Number is
generated and a confirmation email is sent to the parent email address. Admin
can approve (the student is created with the next roll number) or reject from
the dashboard. The approved list works as the merit list.

**Fees Management** - Class-wise fee structure, late fee auto-calculation
(₹50/week after the due date, capped at ₹1,500 per term), UPI payment by parent
with a 12-digit UTR number, verification queue for the admin, printable fee
receipt, defaulter list and one-click fee reminders by email.

**Attendance** - Teacher/admin marks a full class with tap-to-toggle
present/absent. Saving attendance sends an absent email to every absent
student's parent who has an email address, and records the message in
Admin > Messages. Parents see attendance percentage in their login.

**Results** - Admin/teacher enters marks subject-wise or imports them from a
CSV file. Saving marks sends a result email to parents with an email address.
Topper list per class and admit card by roll number are included.

**Notices and Homework** - Admin/teacher publishes in one click; notices appear
on the website Notice Board and are recorded for parents in Admin > Messages.

**Other modules** - Timetable, Transport (add bus routes, driver details and
stops; position updated by the driver/admin), Exam Management, Library (add
books, issue/return, due-date reminders), Staff Management (teachers and
monthly salary status).

**Admin data management** - Add / Edit / Delete students and teachers, search
and class filter, CSV bulk import for existing (old register) students and
teachers, and a downloadable CSV template. The parent mobile number and parent email are used for parent login (the
parent sets their own password, see Login below), and the parent email
receives automatic emails.

## Automatic Email

Automatic email is sent through **Brevo** (free plan, 300 emails per day) from
**A 2 PUBLIC SCHOOL <a2publicschoolpatna@gmail.com>**. Every email uses a
professional HTML format made for its subject - admission received, admission
confirmed, fee reminder, fee receipt, absent alert, examination date sheet and
result - with the school
header, a student detail table, and the school footer (Raja Bazaar, Bailey
Road, Patna-800014, phone 6206919573). A plain-text version is included with
every email. If `BREVO_API_KEY` is not set, emails are honestly logged as
queued in the database and are not claimed as sent. The free Brevo plan adds a
small "Sent with Brevo" line at the bottom of each email.

## Tech and Database

Next.js (App Router) + React + Tailwind CSS, JavaScript, with **MongoDB**
(official `mongodb` driver) for all school data: students, teachers,
admissions, fee payments, attendance, marks, notices, homework, timetable,
exams, library books and issues, bus routes, salary records, messages, email
log, settings and fee structure. The website starts empty - add real students
and teachers from the admin dashboard and everything is saved in the database.

If `MONGODB_URI` is not set, the website still opens and shows a clear
"Database setup is pending" message. No sample data is shown.

## Environment Variables

Add these in Vercel > Project > Settings > Environment Variables (and in
`.env.local` for local work). Never commit real values.

| Name | Purpose |
| ---- | ------- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | Database name, for example `a2_public_school` |
| `ADMIN_PASSWORD` | Password for the admin login (choose a strong one) |
| `TEACHER_PASSWORD` | Shared teacher password, used only by teachers whose own password is not set yet |
| `SESSION_SECRET` | Any long random text, used to sign login sessions |
| `BREVO_API_KEY` | Brevo API key for automatic email |
| `NEXT_PUBLIC_SCHOOL_UPI_ID` | School UPI ID for direct fee payment (optional) |

## Login

| Role | Login |
| ---- | ----- |
| Admin | Password set from **Admin Dashboard - My Password** (before that, `ADMIN_PASSWORD` from Vercel) |
| Teacher | Type own name + own password set by the admin (shared `TEACHER_PASSWORD` only until own password is set) |
| Parent / Student | Registered parent mobile number + the password the parent set themselves |

Passwords are never shown on the website. Keep them private.

**Admin password:** The admin can change the password from
**Admin Dashboard - My Password** (current password + new password, at
least 8 characters). Only a secure hash is saved in MongoDB
(`admin_account` collection) - never the plain password. Once the
dashboard password is set, it is the login password and the old Vercel
`ADMIN_PASSWORD` no longer works on its own. Five wrong attempts lock
the admin login for 15 minutes.

Both routes keep working: the dashboard is the main way to change the
password. The Vercel route works before the first dashboard change, and
as recovery afterwards - if the owner changes `ADMIN_PASSWORD` in
Vercel (Settings - Environment Variables) and redeploys, the website
detects the change, accepts the new Vercel password once, and clears
the dashboard password, so the new Vercel password becomes the login
password. Only someone with access to the Vercel project can do this.
As a last resort, the owner can also delete the single document in the
MongoDB `admin_account` collection to fall back to the Vercel
`ADMIN_PASSWORD`.

**Teacher password:** The admin sets a separate password for every teacher
from **Admin Dashboard - Teachers - Set Password** (at least 8 characters)
and tells that password to the teacher. Only a secure hash is saved in
MongoDB (`teacher_accounts` collection) - never the plain password, and
nobody, including the admin, can see it later. Once a teacher's own
password is set, the shared `TEACHER_PASSWORD` no longer works for that
teacher. Teachers whose own password is not set yet can still login with
the shared password. Five wrong attempts lock the teacher login for 15
minutes. The admin can reset or remove a teacher's password from the same
Teachers page, and a teacher can change their own password after login
from **My Password**. Removing a teacher's own password makes that teacher
fall back to the shared password until a new own password is set.

**Parent password:** First time, the parent taps **First time? Set your
password** on the Login page, enters the mobile number and email given to
the school office, receives a 6 digit verification code on that email, and
chooses their own password (at least 8 characters). Only a secure hash of
the password is saved in MongoDB (`parent_accounts` collection) - never the
plain password, and nobody, including the admin, can see it. Login never
opens with the mobile number alone. **Forgot password?** works the same way
with a fresh email code. The admin can see in Admin > Students whether a
parent password is Set or Not set, and can remove it with **Reset Parent
Password** so the parent can set a new one.

## MongoDB Atlas Free Setup

1. Create a free account at mongodb.com/cloud/atlas.
2. Create a free **M0** cluster.
3. In Database Access, create a database user with a strong password.
4. In Network Access, allow access from anywhere (`0.0.0.0/0`) so Vercel can
   connect.
5. Click Connect > Drivers and copy the connection string. Put the database
   user's password in it and use it as `MONGODB_URI`.

## Deploy on Vercel (Free)

1. Push this repository to GitHub.
2. Go to vercel.com, sign in with GitHub and click **Add New > Project**.
3. Import the `a2-public-school` repository. Framework preset: **Next.js**.
4. In Environment Variables, add every variable from the table above.
5. Click **Deploy**. Vercel gives a public link that opens without login.
6. Open the link, login as admin, and add teachers and students. Data is
   saved in MongoDB and stays after redeploys.

## Run Locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000

Production build:

```bash
npm run build
npm run start
```

## Adding Existing (Old Register) Students

Prepare a sheet with columns `name, class, roll, dob, gender, fatherName,
motherName, parentPhone, parentEmail, address` (one class at a time). In Excel
use *Save As > CSV*, then Admin > Students and import the CSV file. The parent
mobile and parent email are used for parent login (the parent sets their
own password with an email verification code), and the parent email
receives automatic emails. Teachers can be imported with columns
`name, subject, classIncharge, phone, salary`.

## WhatsApp and Payments

No WhatsApp API is connected yet, so WhatsApp messages are recorded in
Admin > Messages and do not reach phones. Automatic email is the live message
channel. A `wa.me` chat button is live on the Contact page.

Fees are paid by direct UPI (0% charge): set `NEXT_PUBLIC_SCHOOL_UPI_ID` to the
school UPI ID; parents pay by UPI and enter the UTR, which the office verifies
before the receipt is generated.

## Project Structure

```
app/            Pages and API routes (app/api)
components/     Header, Footer and database status banner
lib/            data.js (school profile, classes, fees, timetable)
                store.js (database-backed data store for the browser)
                db.js (MongoDB connection, server only)
                email.js and emailTemplates.js (Brevo email, server only)
                auth.js (login session cookie, server only)
```
