# SW_PRO
Software project that seek to solving the problem of how to choose your suitable car based on question that determines your favourites , 

# SmartCar 
### Smart Car Recommendation and Multi-Showroom Platform

## 1. Project Overview

SmartCar is a web-based car recommendation platform designed to connect multiple car showrooms in one centralized system.

The main goal of SmartCar is to help users find cars that match their personal preferences, budget, and needs without having to visit multiple showrooms or manually compare hundreds of available cars.

Instead of searching for cars randomly, users answer a personalized questionnaire consisting of approximately 10–20 questions. Based on their answers, the system analyzes their preferences and recommends the most suitable cars.

For every recommended car, SmartCar provides detailed information, including its specifications, price, and the showroom where it is available. The platform also aims to help users identify the nearest showroom offering their preferred car.

SmartCar also allows users to participate as showroom owners, enabling them to list and manage cars they want to sell.

## 2. Problem Statement

Finding a suitable car can be a time-consuming process.

Customers often need to:
- Visit multiple showrooms to compare available cars.
- Search across different platforms to find suitable vehicles.
- Compare prices and specifications manually.
- Determine which showroom is closest to their location.
- Decide which car best matches their personal needs and budget.

There is no guarantee that the information available across different sources is consistent or easy to compare.

SmartCar aims to simplify this process by providing a centralized platform that connects customers and showrooms and offers personalized car recommendations.

## 3. Project Objectives

The main objectives of SmartCar are:

- Connect multiple car showrooms through one platform.
- Understand customer preferences through an interactive questionnaire.
- Generate personalized car recommendations.
- Compare available cars based on customer preferences and budget.
- Display detailed car specifications and prices.
- Identify nearby showrooms offering recommended cars.
- Allow showroom owners to manage their showroom listings and available vehicles.
- Improve the car-buying experience through a simple and organized system.

## 4. Target Users

SmartCar supports two main user roles:

### 4.1 Customer
A customer can:
- Browse available cars.
- Answer preference-based questions.
- Receive personalized car recommendations.
- View car specifications and prices.
- Compare recommended vehicles.
- Find showrooms offering specific cars.
- Identify nearby showrooms.

### 4.2 Showroom Owner
A showroom owner can:
- Manage showroom information.
- Add cars to the showroom inventory.
- Update car information and prices.
- Manage available car listings.
- Make their vehicles visible to potential customers.

A registered customer may also become a showroom owner without necessarily needing a separate customer account.

## 5. Main System Features

### 5.1 User Management
- User registration and login.
- User profile management.
- Role-based access for customers and showroom owners.

### 5.2 Personalized Questionnaire
- Display questions to understand customer preferences.
- Provide multiple answer options for each question.
- Allow a limited number of selections per question where applicable.
- Store customer answers for recommendation processing.

The questionnaire may contain approximately 10–20 questions, with the possibility of adapting or expanding it according to user preferences.

### 5.3 Car Management
- Store car information and specifications.
- Display available vehicles.
- Support multiple showroom listings for the same car model.
- Maintain listing prices and availability.

### 5.4 Recommendation System
- Analyze customer answers.
- Evaluate available cars according to customer preferences.
- Consider important factors such as budget, car type, fuel type, transmission, and other preferences.
- Calculate a matching score for each suitable car.
- Display the most relevant recommendations.

### 5.5 Showroom Management
- Store showroom information.
- Connect showrooms with their available cars.
- Manage vehicle listings and prices.
- Display showroom contact and location information.

### 5.6 Location-Based Search
- Use customer location and showroom location.
- Calculate distances between customers and showrooms.
- Identify nearby showrooms that offer recommended cars.

## 6. System Design

SmartCar follows a three-tier architecture:

1. Presentation Layer (Frontend)
2. Application Layer (Backend)
3. Data Layer (Database)

### 6.1 Presentation Layer – Frontend

Technologies:
- HTML
- CSS
- JavaScript

Responsibilities:
- Display the user interface.
- Collect user information and questionnaire answers.
- Send HTTP requests to the backend APIs.
- Display recommended cars and showroom information.
- Provide interfaces for customers and showroom owners.

### 6.2 Application Layer – Backend

Technologies:
- Node.js
- Express.js

Responsibilities:
- Handle incoming HTTP requests.
- Implement application business logic.
- Validate user input.
- Manage user authentication and authorization.
- Retrieve and update database records.
- Process questionnaire answers.
- Execute the car recommendation algorithm.
- Calculate distances between customers and showrooms.
- Return structured responses to the frontend.

### 6.3 Data Layer – Database

Technology:
- PostgreSQL

Responsibilities:
- Store user information.
- Store showroom information.
- Store car specifications.
- Store showroom-car listings and prices.
- Store questionnaire questions and options.
- Store user answers.
- Maintain relationships and data integrity through database constraints.

The database structure is designed using an Entity Relationship Diagram (ERD).

## 7. High-Level System Architecture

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
       +------------+------------+
       |            |            |
   User Module  Car Module  Recommendation
       |            |         Module
       |            |            |
       +------------+------------+
                    |
              PostgreSQL
                 Database
```

## 8. Main System Workflow

### Customer Workflow

1. The customer opens the SmartCar platform.
2. The customer registers or logs in.
3. The system displays the preference questionnaire.
4. The customer answers the questions.
5. The frontend sends the answers to the backend.
6. The backend processes and analyzes the answers.
7. The recommendation algorithm evaluates available cars.
8. The system returns the most suitable cars.
9. The customer views car details, prices, and available showrooms.
10. The customer can identify the nearest showroom.

### Showroom Owner Workflow

1. The showroom owner registers or logs in.
2. The system verifies the user's permissions.
3. The owner manages showroom information.
4. The owner adds or updates car listings.
5. The backend validates the submitted information.
6. The database stores the updated records.
7. Available listings become accessible to customers.

## 9. Proposed Backend API Structure

The backend will expose RESTful APIs to allow communication between the frontend and the database.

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

Additional endpoints for showroom management, car listings, and profile management will be implemented during development.

## 10. Recommendation System Concept

The recommendation system is one of the core features of SmartCar.

It analyzes the customer's answers and compares them with the specifications of available vehicles.

A matching score can be calculated using weighted preferences.

For example:
- Budget compatibility.
- Preferred car body type.
- Fuel type.
- Transmission type.
- Number of seats.
- Performance and comfort preferences.

Each preference can have a different importance weight.

The system ranks suitable cars according to their matching scores and returns the best results.

The exact scoring algorithm and weights will be refined during implementation.

## 11. Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| Version Control | Git & GitHub |
| Project Management | GitHub Projects |
| Collaboration | GitHub Issues & Pull Requests |
| Automation | GitHub Actions |

## 12. Development Workflow

The team follows a collaborative development workflow using GitHub.

- GitHub Issues: Track development tasks and bugs.
- GitHub Projects: Organize tasks, priorities, and progress.
- Git Branches: Allow team members to work independently.
- Pull Requests: Review changes before merging.
- GitHub Actions: Automate basic build and test workflows.

All team members are expected to contribute through actual code commits and participate in project development.

## 13. Project Team

SmartCar is developed by a team of five students.

- Deja – Frontend Development.
- Youssef – Database Design and Implementation.
- Abdelrahman Gamal – Backend Development.
- Abdelrahman Mohamed – Backend Development, Database Coordination, and Task Management.
- 
## 14. Future Improvements

Potential future enhancements include:

- More advanced recommendation algorithms.
- Improved location-based showroom discovery.
- Advanced car comparison tools.
- Favorites and saved cars.
- Customer reviews and ratings.
- Notifications about price changes and new listings.
- More detailed showroom analytics.

## 15. Project Status

Currently under development.

The first development phase focuses on establishing the project foundation, implementing a basic working demo, and setting up the GitHub collaboration workflow.

---

**SmartCar – Find the Car That Matches You.**
