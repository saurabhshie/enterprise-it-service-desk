# Backend Architecture Documentation

## 1. Introduction

The backend of the Enterprise IT Service Desk & Ticket Management System is developed using Java and Spring Boot.

It provides REST APIs to manage users, authentication, support tickets, comments, attachments, notifications, SLA policies and reporting.

The backend communicates with the React frontend and stores application data in a PostgreSQL database.

## 2. Backend Technology Stack

| Technology        | Purpose                          |
| ----------------- | -------------------------------- |
| Java 17           | Backend programming language     |
| Spring Boot 3.5.9 | Backend application framework    |
| Spring Web        | REST API development             |
| Spring Security   | Authentication and authorization |
| Spring Data JPA   | Database operations              |
| Hibernate         | ORM framework                    |
| JWT               | Token-based authentication       |
| BCrypt            | Password hashing                 |
| Maven             | Dependency and build management  |
| PostgreSQL        | Relational database              |

## 3. Backend Package Structure

The backend source code is organized under the root package:

`itsm_service_desk`

Main packages:

| Package    | Responsibility                             |
| ---------- | ------------------------------------------ |
| config     | Application and security configuration     |
| controller | REST API request handling                  |
| dashboard  | Dashboard and reporting functionality      |
| dto        | Request and response data transfer objects |
| entity     | Database entity classes                    |
| enum       | Application enumerations                   |
| exception  | Exception handling                         |
| repository | Database access layer                      |
| security   | JWT authentication and user security       |
| service    | Business logic                             |

## 4. Layered Architecture

The backend follows a layered architecture.

### 4.1 Controller Layer

The controller layer receives HTTP requests from the frontend and exposes REST API endpoints.

Main controllers:

- AuthenticationController
- UserController
- TicketController
- CommentController
- AttachmentController
- NotificationController
- TicketHistoryController
- SlaPolicyController
- CategoryController
- RoleController
- EmailController

### 4.2 Service Layer

The service layer contains the application's business logic.

It processes requests received from controllers and coordinates operations with repositories and other application components.

Examples of business operations include:

- User registration and approval.
- Ticket creation and assignment.
- Ticket status management.
- SLA tracking and monitoring.
- Notification management.
- Email notifications.
- Attachment management.
- Password reset operations.

### 4.3 Repository Layer

The repository layer communicates with PostgreSQL through Spring Data JPA.

It provides database operations such as saving, retrieving, updating and deleting application records.

### 4.4 Entity Layer

The entity layer represents database tables using Java classes and JPA annotations.

Examples include:

- User
- Role
- Ticket
- Category
- Comment
- Attachment
- Notification
- TicketHistory
- SlaPolicy
- PasswordResetToken

### 4.5 DTO Layer

Data Transfer Objects are used to transfer request and response data between the frontend and backend.

They help control the information exposed through REST APIs and avoid directly returning certain entity objects.

## 5. Authentication and Authorization

The application uses Spring Security and JSON Web Tokens (JWT).

Authentication workflow:

1. A user submits login credentials.
2. The backend authenticates the user.
3. The application generates a JWT after successful authentication.
4. The frontend stores the returned token.
5. The frontend sends the token in the Authorization header for protected API requests.
6. The JWT authentication filter validates the token.
7. Spring Security establishes the authenticated user context.

### Password Security

- Passwords are hashed using BCrypt.
- Plain-text passwords are not stored in the database.
- JWT is used for authenticated API requests.

### Role-Based Access Control

The application supports three roles:

- ADMIN
- AGENT
- REQUESTER

Access to protected operations is controlled through Spring Security and role-based authorization.

## 6. Ticket Management Workflow

The ticket management module supports:

1. Requester creates a support ticket.
2. The backend generates a ticket number.
3. The ticket is stored in PostgreSQL.
4. An administrator assigns the ticket to an agent.
5. The assigned agent works on the ticket.
6. The agent or administrator updates the ticket status according to authorization rules.
7. Ticket activity is recorded in the history.
8. Notifications inform relevant users about ticket changes.

### Ticket Status Workflow

The implemented workflow includes:

`OPEN → IN_PROGRESS → RESOLVED → CLOSED`

Resolved or closed tickets can also be reopened through the supported workflow.

## 7. SLA Management

The backend supports priority-based Service Level Agreement management.

SLA features include:

- SLA policies based on ticket priority.
- Response deadline calculation.
- Resolution deadline calculation.
- First response tracking.
- Response SLA status tracking.
- Resolution SLA status tracking.
- Automatic SLA monitoring.
- MET and BREACHED status tracking.

## 8. Notification and Email Management

The notification module manages user notifications.

It supports:

- Retrieving notifications for the authenticated user.
- Retrieving unread notification count.
- Marking individual notifications as read.
- Marking all notifications as read.

The email service supports email notifications and password-reset communication.

## 9. Audit Trail

The ticket history module maintains records of important ticket activities.

It supports tracking:

- Ticket status changes.
- Ticket assignment changes.
- Previous and updated assignment information.
- User responsible for recorded changes.

The ticket history API provides access to these records for authorized administrators.

## 10. File Attachment Management

The attachment module supports:

- Uploading files to tickets.
- Recording the uploader.
- Retrieving ticket attachments.
- Downloading stored attachments.
- File size and extension validation.

The upload functionality uses multipart/form-data requests.

## 11. Password Reset Management

The password reset workflow includes:

1. User requests a password reset.
2. The backend generates a secure reset token.
3. The token is stored in hashed form.
4. A reset link is sent through email.
5. The backend validates the token and its expiry.
6. The new password is hashed using BCrypt.
7. The reset token is marked as used.

## 12. Dashboard and Reporting

The backend provides dashboard data, including:

- Ticket summary statistics.
- Priority-wise ticket distribution.
- Category-wise ticket statistics.
- Agent workload.
- SLA performance.
- Recent ticket information.

The frontend consumes these APIs to display dashboard cards, charts and reports.

## 13. API Controller Inventory

The backend contains 11 controllers:

| No. | Controller               | Base Path             |
| --: | ------------------------ | --------------------- |
|   1 | AuthenticationController | `/api/auth`           |
|   2 | UserController           | `/api/users`          |
|   3 | TicketController         | `/api/tickets`        |
|   4 | CommentController        | `/api/comments`       |
|   5 | AttachmentController     | `/api/attachments`    |
|   6 | NotificationController   | `/api/notifications`  |
|   7 | TicketHistoryController  | `/api/ticket-history` |
|   8 | SlaPolicyController      | `/api/sla-policies`   |
|   9 | CategoryController       | `/api/categories`     |
|  10 | RoleController           | `/api/roles`          |
|  11 | EmailController          | `/api/email/test`     |

## 14. Database Integration

The backend uses PostgreSQL database:

`itsm_service_desk`

Spring Data JPA and Hibernate are used for object-relational mapping and database operations.

## 15. Conclusion

The backend provides a structured and modular architecture for enterprise IT support management.

It combines REST API development, secure authentication, role-based authorization, ticket workflows, SLA monitoring, notifications, audit history, file attachments and dashboard reporting.

The layered design helps separate request handling, business logic and database operations.
