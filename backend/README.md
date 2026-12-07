# COMP3123 Assignment II
Employee management application using React, Axios, Express, MongoDB and JWT. The browser calls Express on port 5000; Express reads and writes MongoDB. Docker also runs Mongo Express for database inspection.

## Run
Clone or extract the project. Copy `.env.example` to `.env` in the root and replace JWT_SECRET with a long random value. Run `docker compose up --build`. Open http://localhost:5173 and http://localhost:8081 (database viewer). Health: http://localhost:5000/health returns `{ "status": "ok" }`.

For local development, copy each application's `.env.example` to `.env`, set the backend secret and start MongoDB locally. Run `npm install` in each folder, then `npm start` in backend and `npm run dev` in frontend.

## Configuration
JWT_SECRET signs tokens; MONGODB_URI selects the database; PORT selects the API port; CORS_ORIGIN allows the frontend origin; VITE_API_URL is the browser-accessible API origin. Docker sets all except JWT_SECRET. Never commit .env. MongoDB is not exposed to the host. Pictures and database data use named volumes.

## API
All employee requests require Authorization: Bearer TOKEN.

| Method | Path | Success |
|---|---|---|
| POST | /api/v1/user/signup | 201 |
| POST | /api/v1/user/login | 200 |
| GET | /api/v1/emp/employees | 200 |
| POST | /api/v1/emp/employees | 201 |
| GET | /api/v1/emp/employees/:eid | 200 |
| PUT | /api/v1/emp/employees/:eid | 200 |
| DELETE | /api/v1/emp/employees?eid=ID | 204 |
| GET | /api/v1/emp/employees/search?department=IT&position=Developer | 200 |

Signup takes username, email and password. Login takes username (or email in that field) and password. Employee POST/PUT accept JSON or multipart fields first_name, last_name, email, position, department, salary, date_of_joining and optional profile_picture (JPEG/PNG/WebP, max 2 MB). Search accepts either or both fields, case-insensitive.

## Frontend and security
Routes: /login, /signup, /employees, /employees/add, /employees/:id, /employees/:id/edit. App contains auth, list, form and details components. Axios uses a shared base URL and interceptor. JWT is stored in localStorage, survives refresh and is cleared on logout or invalid session. LocalStorage is accessible to JavaScript, so XSS is a risk. Backend hashes passwords with bcrypt, checks JWT and scopes all employee queries to the authenticated user. Helmet, CORS, input validation, file checks and rate limiting protect the API. Morgan writes logs/app.log without request bodies or authorization headers. Uploaded files use generated names. Images are served as static files.

## Testing
Import Postman_Collection.json. Run signup and login, then employee requests; choose a local image for the upload request. Create a second user and employee, verify both users see only their own list/search and cannot view/edit/delete each other's IDs. Test invalid token, logout, invalid image, oversized image, invalid credentials and six login attempts within a minute (429). Wait a minute after rate limiting. Repeat in React.

## Known limitations
Docker and browser integration tests have not been run in the preparation environment. Static image URLs are accessible to anyone who knows the URL. The health endpoint reports process availability, not database readiness. Local development only; no cloud deployment.
