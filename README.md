# Enterprise IT Service Desk & Ticket Management System

A full-stack web application designed to manage IT support requests, track tickets, monitor Service Level Agreements (SLAs), and improve communication between users and IT support teams.

## 1. Project Overview

The Enterprise IT Service Desk & Ticket Management System provides a centralized platform for handling IT-related issues within an organization.

Users can raise support tickets, track their progress, communicate with support agents, and receive notifications. Administrators can manage users, assign tickets, monitor SLA performance, and review audit records.

The application follows a role-based access control approach to ensure that users can access only the features permitted by their roles.

## 2. Project Objectives

- Centralize IT support ticket management.
- Simplify ticket creation and tracking.
- Implement role-based authentication and authorization.
- Automate ticket assignment and SLA monitoring.
- Improve communication through notifications and email.
- Maintain ticket activity and audit history.
- Provide dashboards and reports for monitoring support operations.

## 3. Technology Stack

### Backend

- Java 17
- Spring Boot 3.5.9
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven

### Frontend

- React
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- Recharts
- Bootstrap
- Lucide React

### Database

- PostgreSQL

### Development Tools

- Eclipse IDE
- Visual Studio Code
- Postman
- pgAdmin
- Git and GitHub
- Node.js and npm

## 4. Key Features

### 4.1 Authentication and User Management

- User registration and login.
- JWT-based authentication.
- Role-based access control.
- BCrypt password hashing.
- Admin approval and rejection of user registrations.
- Admin and Agent account management.
- Forgot password and reset password workflow.
- Secure password handling.

### 4.2 Ticket Management

- Create and view support tickets.
- Automatic ticket number generation.
- Ticket assignment to support agents.
- Ticket status management.
- Priority and category management.
- Ticket comments and communication.
- Ticket search and filtering.

### 4.3 SLA Management

- Priority-based SLA policies.
- Response SLA tracking.
- Resolution SLA tracking.
- Automatic SLA monitoring.
- SLA deadline and status management.

### 4.4 Notifications and Email

- Ticket assignment notifications.
- Ticket status update notifications.
- Unread notification count.
- Individual and bulk notification read operations.
- Email notifications.

### 4.5 Audit Trail

- Track ticket status changes.
- Track ticket assignment changes.
- Maintain ticket history records.
- Review ticket activity through the audit trail interface.

### 4.6 File Attachments

- Upload ticket attachments.
- View uploaded attachments.
- Download attachments.
- File type and size validation.

### 4.7 Dashboard and Reports

- Ticket summary statistics.
- Priority-wise ticket distribution.
- Category-wise ticket statistics.
- Agent workload.
- SLA performance.
- Recent ticket information.

## 5. User Roles

| Role      | Responsibilities                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| ADMIN     | Manage users, approve registrations, assign tickets, manage roles, monitor tickets, and view reports.                 |
| AGENT     | View assigned tickets, update ticket status, communicate with requesters, and manage assigned support requests.       |
| REQUESTER | Register, create support tickets, view personal tickets, add comments, upload attachments, and track ticket progress. |

## 6. Project Structure

```text
enterprise-it-service-desk/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── assets/
│   ├── package.json
│   └── vite.config.js
│
├── itsm-service-desk/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── itsm_service_desk/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── exception/
│   │   │   │       ├── repository/
│   │   │   │       ├── security/
│   │   │   │       └── service/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
├── docs/
│   ├── screenshots/
│   └── SETUP_GUIDE.md
│
├── .gitignore
└── README.md
```

## 7. Prerequisites

Install the following software before running the application:

- Java Development Kit (JDK) 17.
- PostgreSQL.
- Node.js and npm.
- Git.
- Eclipse IDE or another Java IDE.
- Visual Studio Code or another frontend editor.

## 8. Installation and Setup

### Step 1: Clone the Repository

Open PowerShell and run:

```powershell
git clone https://github.com/saurabhshie/enterprise-it-service-desk.git
cd enterprise-it-service-desk
```

### Step 2: Configure PostgreSQL

1. Start PostgreSQL.
2. Create a database named `itsm_service_desk`.
3. Configure your database credentials using environment variables.

### Step 3: Configure Backend Environment Variables

Set the following environment variables before starting the backend:

| Variable      | Purpose                    |
| ------------- | -------------------------- |
| DB_URL        | PostgreSQL database URL    |
| DB_USERNAME   | PostgreSQL username        |
| DB_PASSWORD   | PostgreSQL password        |
| JWT_SECRET    | Secure JWT signing secret  |
| MAIL_USERNAME | Email account username     |
| MAIL_PASSWORD | Email account app password |
| FRONTEND_URL  | Frontend application URL   |

Example local development values:

```text
DB_URL=jdbc:postgresql://localhost:5432/itsm_service_desk
DB_USERNAME=postgres
DB_PASSWORD=<YOUR_DATABASE_PASSWORD>
JWT_SECRET=<YOUR_SECURE_JWT_SECRET>
MAIL_USERNAME=<YOUR_EMAIL_ADDRESS>
MAIL_PASSWORD=<YOUR_EMAIL_APP_PASSWORD>
FRONTEND_URL=http://localhost:5173
```

**Important:** Replace the placeholder values with your own environment variables. Never commit actual passwords, secrets, or credentials to GitHub.

### Step 4: Run the Backend

From the project root, open PowerShell and run:

```powershell
cd itsm-service-desk
```

Build the application:

```powershell
.\mvnw.cmd clean package -DskipTests
```

Run the application:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

### Step 5: Run the Frontend

Open another terminal in the project root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend:

```powershell
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## 9. Application Screenshots

Application screenshots are available in:

```text
docs/screenshots/
```

They demonstrate the application's login, registration, dashboard, ticket management, notifications, and other interfaces.

## 10. API Testing

Backend REST APIs can be tested using Postman.

The backend API base URL is:

```text
http://localhost:8080/api
```

JWT authentication is required for protected endpoints.

## 11. Security

- JWT-based authentication.
- Role-based authorization.
- BCrypt password hashing.
- Environment-based configuration for sensitive credentials.
- Input validation.
- Centralized exception handling.
- Restricted access to protected resources.

Never publish real credentials, JWT secrets, database backups, or private environment files.

## 12. Documentation

For detailed database configuration, environment setup, and application instructions, refer to:

[docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)

## 13. Future Enhancements

Potential improvements include:

- Real-time notifications.
- Advanced reporting and analytics.
- Enhanced SLA escalation workflows.
- Additional automated testing.
- Cloud deployment and monitoring.

## 14. Author

**Saurabh Jotiram Shinde**

B.E. Mechanical Engineering | Aspiring Software Developer

- GitHub: [saurabhshie](https://github.com/saurabhshie)
- LinkedIn: [saurabh-shinde25](https://www.linkedin.com/in/saurabh-shinde25/)

---

_Enterprise IT Service Desk & Ticket Management System — Full-Stack Project_
