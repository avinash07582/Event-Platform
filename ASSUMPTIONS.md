# Assumptions

1. **ES Modules (`"type": "module"`)**: Both `/server` and `/client` use ES Modules (`import`/`export`) for consistent modern syntax and compatibility with ESM-only packages such as `nanoid`.
2. **Empty Folder Tracking**: Empty scaffold folders (`routes`, `controllers`, `middleware`, `utils`, `pages`, `components`) include a `.gitkeep` file so Git tracks the required directory structure.
3. **Tailwind CSS Setup**: The client uses Tailwind CSS v4 via `@tailwindcss/vite` instead of a separate PostCSS config, matching the allowed Vite plugin option.
4. **Event & Registration Schema Alignment**: `Organization` keeps the core fields (`name`, `email`, `phone`, `passwordHash`, `logo`, `description`, `isActive`). `Event` uses flat organizer/contact fields (`organizerName`, `contactEmail`, `contactPhone`), flat theme fields (`primaryColor`, `fontFamily`, `heroTitle`, `heroSubtitle`), `sectionType` (ordered by array position), `fieldType`, `formFields` (`label`, `key`, `fieldType`, `required`, `options`), and `ticketCategories` matched by `name` (stored as `ticketCategoryName` in `Registration`). `sections`, `formFields`, and `ticketCategories` retain Mongoose's automatic `_id` per item.
5. **Email Normalization on Registration**: `Registration.email` is stored with `lowercase: true` and `trim: true` so the `{ event: 1, email: 1 }` compound index and participant searches behave consistently.
6. **Single Express Entry Point & Health Route**: Express setup, middleware (`cookie-parser`, CORS, error handler), `GET /api/health` (`{ status: "ok" }`), `/uploads` static serving, and DB startup live in `server/server.js` (directly under `/server`, without `src/` or a separate `app.js`) to keep the server structure simple.
7. **Local Upload URL Fallback**: When Cloudinary env variables are empty, `uploadImage(file)` saves images to `/server/uploads/` and builds a full URL using `process.env.SERVER_URL || "http://localhost:5000"` so `<img src={...} />` works from the Vite dev server on port 5173.
8. **Dashboard Today Boundary**: `GET /api/dashboard` sets `today` to `00:00:00.000` local server time so events taking place on the current day appear in `upcomingEvents` (`date >= today`) rather than `pastEvents`.

- Registration is free, so there is no payment.
- One email can register only once per event.
- Organizations sign up themselves. The admin panel is not built.
- Images are jpeg, png or webp, max 3 MB.
- The order of landing page sections is the order of the sections array.

