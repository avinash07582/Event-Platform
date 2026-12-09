RULES FOR THE AI AGENT (apply to every prompt)

1. Do ONLY what the current prompt asks. Nothing extra.

2. Use ONLY these packages. Never add another without asking me.
   Server: express, mongoose, dotenv, cors, cookie-parser, bcryptjs, jsonwebtoken,
   multer, nodemailer, nodemon (dev).
   Client: react-router-dom, axios, tailwindcss.

3. I am a fresher. Write beginner-level code: plain if-checks, short functions, simple
   variable names, and a short comment above each step. No clever tricks, no helper layers,
   no validation library, no custom hooks, no React context.

4. Server controllers: destructure req.body, check with plain if-statements, one try/catch.
   Errors are sent as { message: "..." } with the right status code. Never send raw error
   text to the client.

5. Auth: JWT in an httpOnly cookie named "token". The protect middleware reads
   req.cookies.token, does const decoded = jwt.verify(...), loads the user, and sets
   req.user. Never use "Bearer", the Authorization header, localStorage or req.org.

6. Access control: every route that touches one event uses protect, then loadOwnEvent,
   which finds the event with { _id: req.params.eventId, org: req.user._id } and returns
   404 if it is not found or the id is not a valid MongoDB id. Public routes under
   /api/public use no login and return only public fields.

7. Only 3 models exist: Organization, Event, Registration. Do not add models or fields
   without asking. Never return passwordHash.

8. Never hardcode secrets. Use .env and keep .env.example updated.

9. Client: api/axios.js holds the axios instance (baseURL from VITE_API_URL,
   withCredentials: true). Every API call is ONE small function inside api/auth.js,
   api/events.js, api/public.js or api/registrations.js. Pages import those functions.
   Forms use plain useState with ONE error string. Every page shows loading, error and
   empty states. Protected pages are children of the ProtectedRoute layout route.

10. When finished, reply with: files created or changed, how to test, and a git commit
    message. Then STOP and wait.