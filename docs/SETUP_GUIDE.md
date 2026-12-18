# Setup and Execution Guide

## Enterprise IT Service Desk & Ticket Management System

## 1. Introduction

This guide explains how to configure and run the Enterprise IT Service Desk & Ticket Management System on a local Windows development environment.

The project contains two applications:

1. Spring Boot backend
2. React frontend

The backend communicates with PostgreSQL, while the frontend communicates with the backend through REST APIs.

## 2. Required Software

Install the following software before running the project.

| Software           | Purpose                           |
| ------------------ | --------------------------------- |
| Java JDK 17        | Backend development and execution |
| Eclipse IDE        | Backend development               |
| Apache Maven       | Backend build management          |
| PostgreSQL         | Database                          |
| pgAdmin            | Database management               |
| Visual Studio Code | Frontend development              |
| Node.js and npm    | Frontend execution                |
| Postman            | API testing                       |
| Google Chrome      | Application access                |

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
- Vite
- React Router
- Axios
- Bootstrap
- Recharts
- Lucide React

### Database

- PostgreSQL

## 4. Project Structure

The project is organized into backend, frontend and documentation directories.

```text
itsm-service-desk/
│
├── frontend/
│
├── itsm-service-desk/
│   └── src/
│       └── main/
│           ├── java/
│           └── resources/
│
├── docs/
│   ├── BACKEND_ARCHITECTURE.md
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_DOCUMENTATION.md
│   ├── SETUP_GUIDE.md
│   └── screenshots/
│
└── README.md
```

## 5. Database Configuration

### Step 1: Start PostgreSQL

Make sure the PostgreSQL database service is running.

Open pgAdmin and connect to your PostgreSQL server.

### Step 2: Create the Database

Create a database named:

```sql
CREATE DATABASE itsm_service_desk;
```

### Step 3: Configure Database Credentials

Open the backend project in Eclipse.

Navigate to:

`src/main/resources/application.properties`

Configure the database connection using your own PostgreSQL username and password.

Example:

```properties
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/itsm_service_desk}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Set the `DB_USERNAME` and `DB_PASSWORD` environment variables before starting the backend.

**Important:** Never commit database passwords or other secrets to GitHub.

## 6. Backend Setup and Execution

### Step 1: Open Backend Project

Open Eclipse IDE.

Import the backend Spring Boot project as an existing Maven project.

Select the inner `itsm-service-desk` backend directory containing `pom
