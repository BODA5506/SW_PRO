<<<<<<< HEAD
<<<<<<< HEAD
# SW_PRO
Software project that seek to solving the problem of how to choose your suitable car based on question that determines your favourites , 

# SmartCar 
### Smart Car Recommendation and Multi-Showroom Platform
=======
# SmartCar – Intelligent Car Recommendation & Multi-Showroom Platform
>>>>>>> adc5a8aa2decd2a3e9bcd351f706943f763c48d9

## 1. Project Overview

SmartCar is a web-based car recommendation platform designed to help users find vehicles that match their personal preferences, requirements, and budgets.

The platform connects multiple car showrooms through a centralized system where customers can explore available vehicles, compare specifications and prices, and discover showrooms offering their preferred cars.

Instead of searching randomly or manually comparing hundreds of vehicles, users answer a personalized questionnaire consisting of approximately 10–20 questions. Based on their answers, the system analyzes their preferences and ranks the most suitable available cars.

SmartCar also provides showroom owners with the ability to manage their showroom information and vehicle listings.

## 2. Problem Statement

Finding a suitable car can be a time-consuming process. Customers often need to:

- Visit multiple showrooms to compare available cars.
- Search across different platforms to find suitable vehicles.
- Compare prices and specifications manually.
- Identify showrooms offering specific vehicles.
- Decide which car best matches their personal needs and budget.

SmartCar aims to simplify this process by providing a centralized platform that connects customers and showrooms and offers personalized car recommendations.

## 3. Project Objectives

The main objectives are to:

- Help users identify cars that match their needs and budgets.
- Connect multiple car showrooms through one platform.
- Understand customer preferences through an interactive questionnaire.
- Generate personalized car recommendations.
- Compare available cars based on specifications and prices.
- Help customers discover showrooms offering recommended vehicles.
- Provide showroom owners with tools to manage their listings.

## 4. Current Development Status

The project is being developed incrementally through multiple development phases.

### Phase 1 – Initial Foundation

The initial project foundation includes:

- Frontend and backend project structures.
- PostgreSQL database creation using Neon.
- Initial database schema and relationships.
- Initial backend implementation and API testing.
- GitHub repository and collaborative development setup.
- Initial car catalog data.

### Phase 2 – Advanced Development

The following features are planned for further development and integration:

- User authentication and authorization.
- Admin approval for showroom owner accounts.
- Dynamic questionnaire and answer management.
- Car recommendation and ranking system.
- Showroom management.
- Car listing management.
- Frontend and backend integration.
- Comprehensive testing and deployment.

*The implementation status of individual features will be updated as development progresses.*

## 5. Main Features

### 5.1 User Management
- User registration and login.
- User profile management.
- Role-based access for customers and showroom owners.

### 5.2 Personalized Questionnaire
- Display questions to understand customer preferences.
- Provide multiple answer options for each question.
- Allow users to select answers according to question requirements.
- Store customer answers for recommendation processing.

### 5.3 Car Management
- Store car information and specifications.
- Display available vehicles.
- Support multiple showroom listings for the same car model.
- Maintain listing prices and availability.

### 5.4 Recommendation System
- Analyze customer answers.
- Evaluate available cars according to customer preferences.
- Consider factors such as budget, car type, fuel type, transmission, and other preferences.
- Calculate a matching score for suitable cars.
- Rank and display the most relevant recommendations.

### 5.5 Showroom Management
- Store showroom information.
- Connect showrooms with their available cars.
- Manage vehicle listings and prices.
- Display showroom contact and location information.

### 5.6 Location-Based Search
- Use customer and showroom locations.
- Calculate distances between customers and showrooms.
- Identify nearby showrooms offering recommended cars.

## 6. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Frontend styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime environment |
| Express.js | Backend framework and REST API development |
| PostgreSQL | Relational database |
| Neon | Cloud-hosted PostgreSQL database |
| Git & GitHub | Version control and collaboration |
| GitHub Actions | Automated workflows and CI |

*Include Prisma ORM only if it is actually used in the backend.*

## 7. System Architecture

SmartCar follows a three-tier architecture:

1. **Presentation Layer:** Provides the user interface and collects user information.
2. **Application Layer:** Handles business logic, authentication, API requests, and recommendation processing.
3. **Data Layer:** Stores and manages application information.

### General System Flow

```text
             SMARTCAR SYSTEM
                    |
          +---------+---------+
          |                   |
       Customer          Showroom Owner
          |                   |
          +---------+---------+
                    |
                 Frontend
          (HTML, CSS, JavaScript)
                    |
                HTTP / JSON
                    |
              Backend Server
              (Node.js + Express)
                    |
                 Prisma ORM
                    |
             PostgreSQL (Neon)
```

## 8. Database Design

The initial database design consists of seven main entities:

| Table | Description |
|---|---|
| USERS | Stores user account information and roles. |
| SHOWROOMS | Stores showroom information and ownership details. |
| CARS | Stores vehicle specifications and information. |
| SHOWROOM_CARS | Connects cars with showrooms and stores listing details. |
| QUESTIONS | Stores questionnaire questions. |
| QUESTION_OPTIONS | Stores the available options for each question. |
| USER_ANSWERS | Stores users' selected questionnaire answers. |

The database uses relational relationships and foreign keys to maintain data consistency.

The database structure is documented using an Entity Relationship Diagram (ERD).

## 9. Recommendation System

SmartCar is designed to use a weighted matching algorithm to calculate how well each vehicle matches a user's preferences.

The recommendation process considers factors such as:

- Budget and price range.
- Vehicle body type.
- Fuel type.
- Transmission type.
- Performance.
- Safety.
- Comfort and technology.
- Maintenance requirements.

Each criterion contributes to an overall matching score based on its assigned weight.

The system ranks suitable cars according to their matching scores and returns the most relevant results.

The exact scoring algorithm and weights will be refined during implementation.

## 10. Proposed Backend API Structure

The backend exposes RESTful APIs to allow communication between the frontend and the database.

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/questions | Retrieve questionnaire questions |
| POST | /api/answers | Submit questionnaire answers |
| GET | /api/cars | Retrieve available cars |
| GET | /api/cars/:id | Retrieve specific car details |
| GET | /api/showrooms | Retrieve showroom information |
| POST | /api/recommendations | Generate personalized recommendations |

Additional endpoints for showroom management, car listings, and profile management may be added during development.

## 11. Project Structure

The repository is organized into frontend, backend, and GitHub workflow directories.

```text
SW_PRO/
│
├── Backend/
│   └── Backend source files
│
├── Front_end/
│   └── Frontend source files
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── README.md
└── .gitignore
```

*The structure may be extended as additional modules are implemented.*

## 12. Installation and Local Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- Visual Studio Code or another code editor
- Access to the Neon PostgreSQL database

### Clone the Repository

```bash
git clone https://github.com/BODA5506/SW_PRO.git
cd SW_PRO
```

### Backend Setup

```bash
cd Backend
npm install
```

Configure the required environment variables in a local `.env` file according to the backend configuration.

Example:

```env
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_secret_key
PORT=3000
```

Do not commit `.env` files or expose database credentials.

Run the backend using the development script configured in `Backend/package.json`.

### Frontend Setup

Open the `Front_end` directory and follow its project-specific setup instructions.

The frontend communicates with the backend through HTTP API requests.

## 13. Testing

Testing is an important part of the SmartCar development process.

The project uses automated workflows through GitHub Actions and API testing during backend development.

The test suite will cover:

- User registration and login.
- Input validation.
- Authorization and access control.
- Questionnaire operations.
- Database operations.
- Car and showroom management.
- Recommendation calculations.
- Error handling and invalid requests.

## 14. Development Workflow

The team follows a collaborative development workflow using Git and GitHub.

1. Creating a dedicated branch for each feature.
2. Implementing and testing the feature independently.
3. Committing changes using clear and meaningful commit messages.
4. Opening a Pull Request for review.
5. Merging completed and reviewed features into the main branch.

GitHub Issues and Projects are used to organize tasks, track progress, and manage the project backlog.

GitHub Actions is used to automate build and test workflows.

## 15. Team Members and Responsibilities

| Team Member | Main Responsibility |
|---|---|
| Abdelrahman Mohamed | Backend development, database coordination, and project task management. |
| Deja | Frontend development. |
| Youssef | Database design and implementation. |
| Abdelrahman Gamal | Backend development. |

## 16. Documentation

The project documentation includes or plans to include:

- Software Requirements Specification (SRS).
- Entity Relationship Diagram (ERD).
- Use Case Diagram.
- Class Diagram.
- Sequence Diagrams.
- System Architecture Documentation.
- Technical Documentation.
- Agile milestones and Scrum meeting summaries.

## 17. Deployment

The application is being prepared for live deployment.

**Live Application:** Coming Soon.

The production deployment link will be added once the application is successfully deployed and verified.

## 18. Future Improvements

Potential future improvements include:

- More advanced recommendation algorithms.
- Nearby showroom discovery using location services.
- Advanced vehicle comparison tools.
- Favorites and saved cars.
- Customer reviews and ratings.
- Notifications about price changes and new listings.
- Enhanced administrative dashboard.
- More comprehensive automated testing.

## 19. Repository

GitHub Repository:

https://github.com/BODA5506/SW_PRO

---

<<<<<<< HEAD
**SmartCar – Find the Car That Matches You.**
=======
# SmartCar – Intelligent Car Recommendation & Dealership Platform

## 1. Project Overview

SmartCar is a web-based car recommendation and dealership platform designed to help users find vehicles that match their personal preferences, requirements, and budgets.

The platform aims to simplify the car selection process by providing a centralized system where users can explore available vehicles, compare specifications and prices, and discover showrooms offering their preferred cars.

SmartCar is designed to connect customers with multiple car showrooms through an intelligent recommendation system that ranks suitable vehicles based on user preferences.

## 2. Project Objectives

The main objectives of SmartCar are to:

- Help users identify cars that match their needs and budgets.
- Provide a centralized platform for exploring different car models.
- Allow users to compare vehicle specifications and prices.
- Connect customers with car showrooms.
- Provide intelligent car recommendations using a weighted matching algorithm.
- Improve the process of discovering and comparing available vehicles.

## 3. Current Development Status

The project is being developed incrementally through multiple development phases.

**Phase 1 – Initial Foundation**

The initial project foundation has been established, including:

- Initial frontend and backend project structures.
- PostgreSQL database creation using Neon.
- Initial database schema and relationships.
- Initial backend implementation and API testing.
- GitHub repository and collaborative development setup.

**Phase 2 – Advanced Development**

The following features are planned for further development and integration:

- User authentication and authorization.
- Admin approval for showroom owner accounts.
- Dynamic questionnaire and answer management.
- Car recommendation and ranking system.
- Showroom management.
- Car listing management.
- Frontend and backend integration.
- Comprehensive testing and deployment.

*The implementation status of each feature will be updated as development progresses.*

## 4. Main Features

### Planned Core Features

| Feature | Description |
|---|---|
| User Management | Registration, login, and account management. |
| Role-Based Access | Different permissions for customers, showroom owners, and administrators. |
| Questionnaire System | Collecting user preferences through questions and answers. |
| Car Recommendations | Ranking cars according to user preferences. |
| Car Catalog | Displaying car specifications and details. |
| Showroom Management | Allowing showroom owners to manage their showrooms. |
| Car Listings | Connecting cars with showrooms and their prices. |
| Admin Approval | Managing and approving showroom owner accounts. |

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Frontend styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime environment |
| Express.js | Backend framework and REST API development |
| PostgreSQL | Relational database |
| Neon | Cloud-hosted PostgreSQL database |
| Prisma ORM | Database access and management |
| Git & GitHub | Version control and collaboration |
| GitHub Actions | Automated workflows and CI/CD |

## 6. System Architecture

SmartCar follows a client-server architecture.

The system consists of three main layers:

1. **Frontend Layer:** Provides the user interface and allows users to interact with the platform.
2. **Backend Layer:** Handles business logic, authentication, API requests, and communication with the database.
3. **Database Layer:** Stores user accounts, cars, showrooms, questions, answers, and car listings.

### General System Flow

```text
        User
         |
         v
     Frontend
  (HTML, CSS, JS)
         |
         v
    RESTful APIs
         |
         v
   Backend Server
  (Node.js, Express)
         |
         v
     Prisma ORM
         |
         v
 PostgreSQL Database
        (Neon)
```

## 7. Database Design

The initial database design consists of seven main entities:

| Table | Description |
|---|---|
| USERS | Stores user account information and roles. |
| SHOWROOMS | Stores showroom information and ownership details. |
| CARS | Stores vehicle specifications and information. |
| SHOWROOM_CARS | Connects cars with showrooms and stores listing details. |
| QUESTIONS | Stores questionnaire questions. |
| QUESTION_OPTIONS | Stores the available options for each question. |
| USER_ANSWERS | Stores users' selected questionnaire answers. |

The database uses relational relationships and foreign keys to maintain data consistency.

## 8. Recommendation System

SmartCar is designed to use a weighted matching algorithm to calculate how well each vehicle matches a user's preferences.

The recommendation process is planned to consider factors such as:

- Budget and price range.
- Vehicle body type.
- Fuel type.
- Transmission type.
- Performance.
- Safety.
- Comfort and technology.
- Maintenance requirements.

Each criterion contributes to an overall matching score, allowing the system to rank suitable vehicles.

## 9. Project Structure

The current repository contains the initial frontend and backend project directories.

```text
SW_PRO/
│
├── Backend/
│   └── Backend source files
│
├── Front_end/
│   └── Frontend source files
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── README.md
└── .gitignore
```

*The directory structure may be extended as additional modules and documentation are implemented.*

## 10. Installation and Local Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- A code editor such as Visual Studio Code
- Access to the Neon PostgreSQL database

### Clone the Repository

```bash
git clone https://github.com/BODA5506/SW_PRO.git
cd SW_PRO
```

### Backend Setup

```bash
cd Backend
npm install
```

Configure the required environment variables in a local `.env` file according to the backend configuration.

Example:

```env
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_secret_key
PORT=3000
```

Do not commit `.env` files or expose database credentials.

Run the backend using the development script configured in `Backend/package.json`.

### Frontend Setup

Open the `Front_end` directory and follow its project-specific setup instructions.

The frontend communicates with the backend through HTTP API requests.

*Exact run commands should be maintained according to the current package scripts and frontend configuration.*

## 11. Testing

Testing is an important part of the SmartCar development process.

The project uses automated workflows through GitHub Actions and API testing during backend development.

The test suite will cover core functionalities, including:

- User registration and login.
- Input validation.
- Authorization and access control.
- Questionnaire operations.
- Database operations.
- Car and showroom management.
- Recommendation calculations.
- Error handling and invalid requests.

Test coverage and execution instructions will be documented as the test suite expands.

## 12. Development Workflow

The team follows a feature-first development workflow using Git and GitHub.

The development process includes:

1. Creating a dedicated branch for each feature.
2. Implementing and testing the feature independently.
3. Committing changes using clear and meaningful commit messages.
4. Opening a Pull Request for review.
5. Merging completed and reviewed features into the main branch.

GitHub Issues and Projects are used to organize tasks, track progress, and manage the project backlog.

## 13. Team Members and Responsibilities

| Team Member | Main Responsibility |
|---|---|
| Abdelrahman Mohamed | Backend development, database coordination, and project task management. |
| Deja | Frontend development. |
| Youssef | Database design and implementation. |
| Abdelrahman Gamal | Backend development. |

*Additional team contributions and responsibilities will be documented as the project progresses.*

## 14. Documentation

The project documentation will include:

- Software Requirements Specification (SRS).
- Entity Relationship Diagram (ERD).
- Use Case Diagram.
- Class Diagram.
- Sequence Diagrams.
- System Architecture Documentation.
- Technical Documentation.
- Agile milestones and Scrum meeting summaries.

## 15. Deployment

The application is being prepared for live deployment.

The production deployment link will be added here once the application is successfully deployed and verified.

**Live Application:** Coming Soon.

## 16. Repository

GitHub Repository:

https://github.com/BODA5506/SW_PRO

## 17. Future Improvements

Potential future improvements include:

- More advanced recommendation algorithms.
- Nearby showroom discovery using location services.
- Improved vehicle comparison tools.
- Enhanced administrative dashboard.
- More comprehensive automated testing.
- Performance and security improvements.

---

**SmartCar – Making Car Discovery Smarter and Easier.**
>>>>>>> 78016b0e5ada4b686b554a5af766d95202890aaa
=======
**SmartCar – Making Car Discovery Smarter and Easier.**
>>>>>>> adc5a8aa2decd2a3e9bcd351f706943f763c48d9
