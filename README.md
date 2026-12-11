# Event Management and Registration Platform

A full-stack web app where organizations sign up, create events, build a public landing page for each event without writing code, collect registrations through a custom form, and manage participants from a dashboard. All registrations are free, so there is no payment gateway.

Built as the take-home hiring assignment for Addon Shareware Private Limited.

| | |
|---|---|
| Live app | https://event-platform-frontend-0jqt.onrender.com |
| Live API | https://event-platform-6kq3.onrender.com 
| Demo video |https://drive.google.com/file/d/1p9mXM49wqeRSMaz0642GHlmzfJkN_YjZ/view?usp=sharing|
| Repository | https://github.com/avinash07582/Event-Platform |

> The API runs on a free Render instance, which sleeps when idle. The first request can take 30 to 50 seconds. Open the API health link once before testing.

---



## Tech stack and why

| Part | Choice | Why |
|---|---|---|
| Frontend | React 19 (Vite), React Router 7, Tailwind CSS 4, Axios | Component-based UI, fast dev server, responsive layouts with utility classes |
| Backend | Node.js, Express 4 | Same language as the frontend, small and easy to explain |
| Database | **MongoDB** with Mongoose 8 | See below |
| Authentication | JWT stored in an **httpOnly cookie**, passwords hashed with bcrypt | JavaScript cannot read an httpOnly cookie, so a script injected into the page (XSS) cannot steal the login token |
| Email | Nodemailer over SMTP | Works with any provider (Gmail, Mailtrap, and others) |
| Image storage | Cloudinary, with a local `server/uploads` fallback | Cloudinary survives server restarts. The local fallback keeps development simple |

### Why MongoDB

The landing page sections, the registration form fields, and the ticket categories are flexible lists that differ for every event. They are stored as arrays **inside the Event document**, because they always load together with the event. The public event page therefore needs only one database query.

Registrations are kept in their own collection. An event can have thousands of them, and we need to search, filter, and export them, so embedding them inside Event would make that document huge and awkward to query.

---

## Features completed

**Core modules 1 to 9**

1. **Organization registration and authentication**: sign up with name, email, phone, password, logo, description. Login and logout. Each organization sees only its own data, enforced on the server.
2. **Organization dashboard**: total events, active events, total registrations, upcoming and past events, recent registrations, and a quick "Create Event" action.
3. **Event creation**: a 4-step wizard (basic info, date and venue, organizer and contact, images) with name, description, category, date, start and end time, venue or meeting link, online or offline, organizer and contact details, banner, and logo. Events can be edited later.
4. **Landing page builder**: one template, with headline and sub headline, banner upload, main color, font choice (5 fonts), and 7 sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact). Sections can be added, removed, shown or hidden, and reordered with Up and Down buttons. A **Preview** button shows the page before publishing.
5. **Dynamic registration form builder**: quick-add buttons for common fields (college, course, year of study, company, designation, age, gender, address) plus custom fields. 9 field types (short text, long text, email, phone, number, dropdown, radio, checkbox, date), required or optional, and custom options for dropdown, radio and checkbox. Validation for required fields, email format, phone format, and numbers. The form appears automatically on the public page.
6. **Ticket categories and capacity**: multiple categories with a quantity each, a maximum registration limit for the event, registration start and end dates, remaining seats shown on the public page, and registrations that stop automatically when seats run out or the end date passes.
7. **Publishing and public link**: a unique readable URL such as `/event/techfest-2027`. Anyone can open it without logging in. The organizer can publish, unpublish, close registrations, reopen, cancel, or delete the event.
8. **Participant registration**: all submitted answers are saved, a unique registration ID is generated (for example `REG-7K2M9QXA`), the chosen ticket category is stored, a confirmation page is shown, and a confirmation email is sent.
9. **Event management dashboard**: per-event stats (total registrations, per-category counts with progress bars, seats remaining), a participant table with search by name, email or phone, filters by ticket category and registration date, a details view for each participant, and **CSV export**.

**UI and UX (module 11)**: responsive on mobile, tablet and desktop. Client and server validation. Loading, empty and error states on every page. A step-by-step event creation flow.

## Features skipped

| Item | Reason |
|---|---|
| Admin panel (bonus module 10) | Time. Core modules came first |
| QR code ticket | Bonus, not built |
| Drag-and-drop section reordering | Up and Down buttons are used instead, which the assignment allows |
| Extra landing page templates | One template only |
| Registrations-over-time chart | Per-category progress bars are shown instead |
| File upload field type | Bonus, not built |
| Custom validation rules (min and max length or range) | Bonus, not built |
| Multiple event images and promotional video link | Bonus, not built |
| Speaker photos and sponsor logos | Each landing page section uses a title and a text box, so there are no per-person image uploads |
| Automated tests | Time. Manual testing only |

## Known issues

- **Confirmation emails do not send from the free Render server.** Render's free web services block outbound SMTP on ports 25, 465 and 587. The registration still succeeds and the error is only logged. Emails work locally. To send email in production, use a paid Render instance or an email provider that works over HTTPS or a different port (for example the Mailtrap sandbox on port 2525).
- The free Render server sleeps when idle, so the first request is slow.
- Cross-site cookies (frontend and backend on different domains) can be blocked by Safari or by browsers with strict tracking protection. Chrome and Firefox work.
- No rate limiting on login or on the public registration route.
- The participant list has no pagination. It loads all registrations for an event.
- The duplicate-email check runs in code, but there is no unique database index on `{ event, email }`, so two simultaneous requests with the same email could both pass.
- File type checks use the MIME type sent by the browser, not the file contents.
- By default a new event's registration closes at the start of the event date. This can be changed on the Tickets page.

---

## Run locally

**Requirements:** Node.js 18 or newer, a MongoDB database (a free MongoDB Atlas cluster is fine), and an SMTP account (Mailtrap sandbox is easiest for testing).

```bash
# 1. Get the code
git clone <your-repo-url>
cd <repo-folder>

# 2. Start the backend
cd server
npm install
cp .env.example .env        # then open .env and fill in the values
npm run dev                 # runs on http://localhost:7000

# 3. Start the frontend (in a second terminal)
cd client
npm install
cp .env.example .env
npm run dev                 # runs on http://localhost:5174
```

Open the frontend address in your browser and sign up.

### Environment variables: `server/.env`

| Name | Meaning |
|---|---|
| `PORT` | Server port (7000) |
| `NODE_ENV` | `development` locally, `production` when deployed. In production the login cookie becomes `Secure` and `SameSite=None` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random text used to sign login tokens. Never commit it |
| `JWT_EXPIRES_IN` | Token life, for example `7d` |
| `CLIENT_URL` | Frontend address allowed by CORS. Separate several with commas. No trailing slash |
| `SERVER_URL` | This server's own address, used to build image links for locally stored uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Email account settings |
| `EMAIL_FROM` | Sender shown on confirmation emails |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional. If all three are set, images go to Cloudinary. Otherwise they are saved in `server/uploads` |

### Environment variables: `client/.env`

| Name | Meaning |
|---|---|
| `VITE_API_URL` | Backend API address including `/api`, for example `http://localhost:7000/api`. Vite reads this at **build time**, so rebuild after changing it |

`.env` files are listed in `.gitignore`. Only `.env.example` files are committed.

---

## Project structure

```
server/
  server.js                Express app: CORS, cookies, routes, error handler
  config/db.js             MongoDB connection
  models/                  Organization, Event, Registration
  middleware/auth.js       protect: reads the cookie, jwt.verify, sets req.user
  middleware/ownership.js  loadOwnEvent: event must belong to req.user
  controllers/             auth, dashboard, event, eventSettings, public, registration
  routes/                  auth, dashboard, event, public
  utils/upload.js          image upload (Cloudinary or local)
  utils/email.js           confirmation email

client/src/
  api/                     axios.js plus one small function per API call
  components/              Navbar, ProtectedRoute, EventLandingPage, DynamicForm,
                           EventActions, EventStats, Participants, EventFields
  pages/                   Login, Signup, Dashboard, MyEvents, CreateEvent, EditEvent,
                           ManageEvent, LandingPageBuilder, FormBuilder, Tickets,
                           PublicEvent, Confirmation
```

---

## Database schema

Three collections.

**Organization**

| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase |
| phone | String | required |
| passwordHash | String | bcrypt hash, never returned by the API |
| logo | String | image URL |
| description | String | |
| isActive | Boolean | default true |

**Event**

| Field | Type | Notes |
|---|---|---|
| org | ObjectId | owner, references Organization |
| title, slug | String | slug is unique and forms the public URL |
| description, category | String | |
| date, startTime, endTime | Date, String, String | times as `HH:MM` |
| mode, venue | String | `online` or `offline`, address or meeting link |
| organizerName, contactEmail, contactPhone | String | |
| banner, logo | String | image URLs |
| status | String | `draft`, `published`, `closed`, `cancelled` |
| registrationStart, registrationEnd | Date | |
| maxRegistrations, totalRegistered | Number | overall seat limit and a counter |
| primaryColor, fontFamily, heroTitle, heroSubtitle | String | landing page look |
| sections[] | embedded | `sectionType`, `title`, `enabled`, `content`. **Array order is page order** |
| formFields[] | embedded | `label`, `key`, `fieldType`, `required`, `options[]` |
| ticketCategories[] | embedded | `name`, `quantity`, `seatsLeft` |

**Registration**

| Field | Type | Notes |
|---|---|---|
| event | ObjectId | references Event |
| registrationId | String | unique, for example `REG-7K2M9QXA` |
| ticketCategoryName | String | |
| answers | Mixed | form answers keyed by each field's `key` |
| name, email, phone | String | copied from answers for easy search |
| createdAt | Date | automatic |

```mermaid
erDiagram
  ORGANIZATION ||--o{ EVENT : owns
  EVENT ||--o{ REGISTRATION : receives
  ORGANIZATION {
    ObjectId _id
    string name
    string email
    string passwordHash
    string logo
    boolean isActive
  }
  EVENT {
    ObjectId _id
    ObjectId org
    string title
    string slug
    string status
    number maxRegistrations
    number totalRegistered
    array sections
    array formFields
    array ticketCategories
  }
  REGISTRATION {
    ObjectId _id
    ObjectId event
    string registrationId
    string ticketCategoryName
    object answers
    string email
  }
```

---

## API overview

Routes marked **login** need the login cookie. Every route that has `:eventId` also checks that the event belongs to the logged-in organization.

| Method and path | Access | Purpose |
|---|---|---|
| `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout` | public | Account and session |
| `GET /api/auth/me` | login | Current organization |
| `GET /api/dashboard` | login | Dashboard numbers and lists |
| `POST /api/events`, `GET /api/events` | login | Create and list own events |
| `GET`, `PUT`, `DELETE /api/events/:eventId` | login + owner | Read, update, delete |
| `POST /api/events/:eventId/images` | login + owner | Upload banner and logo |
| `PUT /api/events/:eventId/landing-page` | login + owner | Save look and sections |
| `PUT /api/events/:eventId/form-fields` | login + owner | Save the registration form |
| `PUT /api/events/:eventId/tickets` | login + owner | Save ticket categories, limit, dates |
| `PUT /api/events/:eventId/status` | login + owner | publish, unpublish, close, reopen, cancel |
| `GET /api/events/:eventId/stats` | login + owner | Registration counts |
| `GET /api/events/:eventId/registrations` | login + owner | Participants, with search and filters |
| `GET /api/events/:eventId/registrations/export` | login + owner | CSV download |
| `GET /api/events/:eventId/registrations/:regId` | login + owner | One participant's full details |
| `GET /api/public/events/:slug` | public | Public event page data |
| `POST /api/public/events/:slug/register` | public | Register a participant |
| `GET /api/public/registrations/:registrationId` | public | Confirmation page data |

---

## Security and data handling

- **Passwords** are hashed with bcrypt. `passwordHash` is never sent in a response.
- **Login** uses a JWT in an httpOnly cookie. The `protect` middleware runs `jwt.verify`, loads the user, and sets `req.user`.
- **Access control is enforced on the server.** The `loadOwnEvent` middleware finds an event with both the event id **and** `org: req.user._id`. If it does not match, the answer is `404`, so one organization cannot even tell that another organization's event exists. The React `ProtectedRoute` is only for user experience.
- **Public routes** return a hand-picked list of fields. They never expose the owner, and draft or cancelled events return `404`.
- **Seats cannot be oversold.** A seat is reserved with one atomic `findOneAndUpdate` that only succeeds if the event limit and the category's `seatsLeft` are both still above zero. If saving the registration fails afterwards, the seat is given back.
- **Server-side validation** on all input, with HTML tags stripped from text. The browser validates too, only for quicker feedback.
- **Image uploads** are limited to JPEG, PNG and WebP, up to 3 MB.
- **CSV export** protects against CSV injection: cells that start with `=`, `+`, `-` or `@` get a leading `'`.
- **CORS** allows only the configured frontend address, with credentials.
- **Secrets** live in `.env`, which is not committed.

---

## Assumptions

- Registration is free, so there is no payment step.
- One email address can register only once per event.
- Name and Email are mandatory form fields and cannot be removed, because registrations, duplicate checks, search, and emails depend on them.
- The order of landing page sections is the order of the sections list.
- A new event starts as a draft with default sections, a default form (Full Name, Email, Phone), and one "General" ticket category of 100 seats.
- A ticket category that already has registrations cannot be renamed or removed, and its quantity cannot go below the registered count.
- Landing page section content is plain text, with line breaks kept.
- The platform admin panel is out of scope for this submission.

---

## Deployment notes

- **Database:** MongoDB Atlas, with network access allowed from the hosting provider.
- **Backend:** Render Web Service. Root directory `server`, build command `npm install`, start command `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (the exact frontend address, no trailing slash), `SERVER_URL`, the SMTP variables, and the Cloudinary variables.
- **Frontend:** Render Static Site. Root directory `client`, build command `npm install && npm run build`, publish directory `dist`, with environment variable `VITE_API_URL=<backend address>/api`. Add a **Rewrite** rule from `/*` to `/index.html` so refreshing a page such as `/event/some-slug` does not return a 404. (`client/vercel.json` contains the same rule for Vercel.)