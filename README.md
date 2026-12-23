
SmartCar (CarMatch)
A web-based car recommendation platform that helps users discover suitable vehicles based on their preferences, budget, and intended use. The platform also supports showroom owners who can manage vehicle listings.
Live Application
- Frontend: https://smartcar-frontend-omega.vercel.app
- Backend API: https://smartcar-backend.vercel.app
- GitHub Repository: https://github.com/BODA5506/SW_PRO
Deployment URLs are documented here as the project's current deployment addresses. Verify that both services are reachable before the project discussion.

Main Features
Customers
=======
# SmartCar (CarMatch)

A web-based car recommendation platform that helps users discover suitable vehicles based on their preferences, budget, and intended use. The platform also supports showroom owners who can manage vehicle listings.

## Live Application

- **Frontend:** https://smartcar-frontend-omega.vercel.app
- **Backend API:** https://smartcar-backend.vercel.app
- **GitHub Repository:** https://github.com/BODA5506/SW_PRO

> Deployment URLs are documented here as the project's current deployment addresses. Verify that both services are reachable before the project discussion.

## Main Features

### Customers
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
- Register and sign in.
- Complete a car-preference quiz.
- Receive ranked car recommendations based on the submitted answers and available vehicle data.
- View car details.
- Save cars and review quiz history through the dashboard.

Showroom Owners
=======

### Showroom Owners
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
- Register as a showroom owner.
- Manage showroom information and vehicle listings.
- Create listings with vehicle information and an optional car image.
- Upload supported images (JPEG, PNG, or WebP) through the backend to Cloudinary.

Recommendation System
- Uses weighted matching across supported preference attributes.
- Applies budget and other supported constraints.
- Accounts for incomplete vehicle data; recommendation scores should be interpreted alongside the displayed data-availability information.
Technology Stack
Layer	Technologies
Frontend	HTML, CSS, JavaScript
Backend	Node.js, Express 5
Database	PostgreSQL (Neon)
ORM / Schema	Prisma 7
Validation	Zod
Authentication	JSON Web Tokens (JWT), bcrypt
Image storage	Cloudinary, Multer
Automated tests	Node.js test runner
CI	GitHub Actions
Repository Structure
=======

### Recommendation System
- Uses weighted matching across supported preference attributes.
- Applies budget and other supported constraints.
- Accounts for incomplete vehicle data; recommendation scores should be interpreted alongside the displayed data-availability information.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL (Neon) |
| ORM / Schema | Prisma 7 |
| Validation | Zod |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Image storage | Cloudinary, Multer |
| Automated tests | Node.js test runner |
| CI | GitHub Actions |

## Repository Structure

```text
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
SW_PRO/
├── Backend/
│   ├── prisma/                 # Prisma schema and migrations
│   ├── src/
│   │   ├── config/             # Database and service configuration
│   │   ├── controllers/        # API request handlers
│   │   ├── middlewares/        # Authentication, validation, uploads, etc.
│   │   ├── routes/             # API routes
│   │   └── services/           # Business logic
│   ├── package.json
│   └── package-lock.json
├── Front_end/
│   ├── css/
│   ├── js/
│   └── *.html
├── .github/
│   └── workflows/              # GitHub Actions workflows
└── README.md

Folder names above describe the high-level organization. Check the repository tree for the exact current filenames.

Local Setup
Prerequisites


> Folder names above describe the high-level organization. Check the repository tree for the exact current filenames.

## Local Setup

### Prerequisites
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
- Node.js (use Node.js 22 LTS to match the current CI workflow).
- npm.
- A PostgreSQL database, such as a Neon PostgreSQL database.
- Cloudinary credentials if testing image uploads.

1. Clone the repository
git clone https://github.com/BODA5506/SW_PRO.git
cd SW_PRO
2. Configure the backend
cd Backend
npm ci
Create a local .env file inside Backend/:
=======

### 1. Clone the repository

```bash
git clone https://github.com/BODA5506/SW_PRO.git
cd SW_PRO
```

### 2. Configure the backend

```bash
cd Backend
npm ci
```

Create a local `.env` file inside `Backend/`:

```env
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
JWT_SECRET="YOUR_LONG_RANDOM_SECRET"
CLOUDINARY_CLOUD_NAME="YOUR_CLOUDINARY_CLOUD_NAME"
CLOUDINARY_API_KEY="YOUR_CLOUDINARY_API_KEY"
CLOUDINARY_API_SECRET="YOUR_CLOUDINARY_API_SECRET"

- Replace the placeholders locally; never commit .env or publish credentials.
- DATABASE_URL must point to your PostgreSQL database.
- Cloudinary values are required for image-upload functionality.
- Use the project's existing Prisma configuration and migrations. For a database that needs the committed migrations applied, run:
npx prisma migrate deploy
npx prisma generate
3. Start the backend
From the Backend/ directory:
npm run dev
For a non-development start:
npm start
The backend uses the port configured by the application/environment. Check Backend/src/server.js for the exact local port and API mount path.
4. Run the frontend
Open the Front_end/ folder in VS Code and serve it with the Live Server extension (or another static HTTP server). Open the frontend URL provided by that server.

Check Front_end/js/api.js and its environment/configuration section if you need to change the API base URL for local development. The deployed frontend should use the deployed backend URL.
Running Tests
From the Backend/ directory, configure the test environment file expected by the project (.env.test) and run:
npm test
The current test script uses Node's built-in test runner and loads .env.test. Do not commit .env.test or real credentials.
CI Workflow
The repository includes a GitHub Actions workflow for backend tests. It installs dependencies, generates the Prisma Client, and runs the backend test suite.

Before relying on it for Phase 2 evaluation, verify that the workflow triggers on the repository's actual target branch (main or master) and that the workflow file path filters match the real workflow filename. The workflow currently present in the repository should be checked and corrected if its branch/path filters still reference an older branch or filename.
CI testing is not the same as automated deployment. If deployment through GitHub Actions is required, configure and document a separate deployment job or a verified deployment workflow.

Project Documentation
Add or maintain the following project artifacts in the repository:
- docs/SRS.md — Software Requirements Specification.
- docs/diagrams/ — Use Case, Class, Sequence, Activity, ERD, and architecture diagrams.
- docs/meeting-notes/ — dated Scrum meeting notes.
- GitHub Issues / Projects — prioritized product backlog.
- GitHub Milestones — phase or sprint goals with due dates.
- Pull Requests — feature-level reviews and merge history.
Only mark a document or process as complete after it has actually been created and reviewed.
Team Workflo1. Create a separate branch for each feature (for example, feature/car-image-upload).
2. Implement and test the feature on that branch.
3. Open a Pull Request targeting main.
=======
```

- Replace the placeholders locally; never commit `.env` or publish credentials.
- `DATABASE_URL` must point to your PostgreSQL database.
- Cloudinary values are required for image-upload functionality.
- Use the project's existing Prisma configuration and migrations. For a database that needs the committed migrations applied, run:

```bash
npx prisma migrate deploy
npx prisma generate
```

### 3. Start the backend

From the `Backend/` directory:

```bash
npm run dev
```

For a non-development start:

```bash
npm start
```

The backend uses the port configured by the application/environment. Check `Backend/src/server.js` for the exact local port and API mount path.

### 4. Run the frontend

Open the `Front_end/` folder in VS Code and serve it with the Live Server extension (or another static HTTP server). Open the frontend URL provided by that server.

Check `Front_end/js/api.js` and its environment/configuration section if you need to change the API base URL for local development. The deployed frontend should use the deployed backend URL.

## Running Tests

From the `Backend/` directory, configure the test environment file expected by the project (`.env.test`) and run:

```bash
npm test
```

The current test script uses Node's built-in test runner and loads `.env.test`. Do not commit `.env.test` or real credentials.

## CI Workflow

The repository includes a GitHub Actions workflow for backend tests. It installs dependencies, generates the Prisma Client, and runs the backend test suite.

Before relying on it for Phase 2 evaluation, verify that the workflow triggers on the repository's actual target branch (`main` or `master`) and that the workflow file path filters match the real workflow filename. The workflow currently present in the repository should be checked and corrected if its branch/path filters still reference an older branch or filename.

> CI testing is not the same as automated deployment. If deployment through GitHub Actions is required, configure and document a separate deployment job or a verified deployment workflow.

## Project Documentation

Add or maintain the following project artifacts in the repository:

- `docs/SRS.md` — Software Requirements Specification.
- `docs/diagrams/` — Use Case, Class, Sequence, Activity, ERD, and architecture diagrams.
- `docs/meeting-notes/` — dated Scrum meeting notes.
- GitHub Issues / Projects — prioritized product backlog.
- GitHub Milestones — phase or sprint goals with due dates.
- Pull Requests — feature-level reviews and merge history.

Only mark a document or process as complete after it has actually been created and reviewed.

## Team Workflow

1. Create a separate branch for each feature (for example, `feature/car-image-upload`).
2. Implement and test the feature on that branch.
3. Open a Pull Request targeting `main`.
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
4. Review the changes and resolve requested updates.
5. Merge the Pull Request after it is complete.
6. Keep commits focused and attributable to the team member who performed the work.
7. Link related Issues to Pull Requests and Milestones.

Project Status and Limitations
=======

## Project Status and Limitations

>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
- Recommendation quality depends on the availability and completeness of vehicle attributes in the database.
- Imported vehicle records may not contain all technical attributes or images.
- Image upload is supported in the showroom listing creation flow; image replacement should not be described as supported unless it has been implemented and tested.
- The project has a backend automated test suite. Refer to the latest GitHub Actions run and local test output for the current test result.

Contributors
Add each team member's name and their actual implemented features / contributions here. Do not claim contributions that are not reflected in the repository's branches, commits, and Pull Requests.
Course: CSCI313 — Software Engineering
Project: SmartCar (CarMatch)
=======

## Contributors

Add each team member's name and their actual implemented features / contributions here. Do not claim contributions that are not reflected in the repository's branches, commits, and Pull Requests.

---

**Course:** CSCI313 — Software Engineering  
**Project:** SmartCar (CarMatch)
>>>>>>> e77bcbc (Update README and add Scrum meeting notes)
