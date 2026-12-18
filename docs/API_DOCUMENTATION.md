# REST API Documentation

## Enterprise IT Service Desk & Ticket Management System

## 1. Introduction

This document describes the REST APIs developed for the Enterprise IT Service Desk & Ticket Management System.

The backend is developed using Java 17 and Spring Boot 3.5.9.

The APIs allow the React frontend to communicate with the backend for authentication, user management, ticket management, SLA tracking, notifications, reporting and other application features.

**Backend Base URL:** `http://localhost:8080`

**API Communication:** HTTP/REST

**Authentication:** JWT (JSON Web Token)

## 2. Authentication

The application uses JWT-based authentication.

For protected API requests, the frontend sends the token through the Authorization header.

Example:

```http
Authorization: Bearer <JWT_TOKEN>
```

The backend validates the token through Spring Security before processing protected requests.

The application supports three roles:

- ADMIN
- AGENT
- REQUESTER

Access restrictions depend on the endpoint, Spring Security configuration and service-level authorization.

## 3. Authentication APIs

**Controller:** AuthenticationController

**Base Path:** `/api/auth`

| No. | Method | Endpoint                    | Access | Description                        |
| --: | ------ | --------------------------- | ------ | ---------------------------------- |
|   1 | POST   | `/api/auth/login`           | Public | Authenticate user and generate JWT |
|   2 | POST   | `/api/auth/forgot-password` | Public | Request password reset             |
|   3 | POST   | `/api/auth/reset-password`  | Public | Reset password using token         |

## 4. User Management APIs

**Controller:** UserController

**Base Path:** `/api/users`

| No. | Method | Endpoint                  | Access              | Description                      |
| --: | ------ | ------------------------- | ------------------- | -------------------------------- |
|   1 | GET    | `/api/users`              | ADMIN               | Retrieve all users               |
|   2 | GET    | `/api/users/{id}`         | ADMIN               | Retrieve user by ID              |
|   3 | POST   | `/api/users`              | Public registration | Register a new REQUESTER         |
|   4 | POST   | `/api/users/admin`        | ADMIN               | Create an ADMIN or AGENT account |
|   5 | GET    | `/api/users/pending`      | ADMIN               | Retrieve pending registrations   |
|   6 | PUT    | `/api/users/{id}/approve` | ADMIN               | Approve user registration        |
|   7 | PUT    | `/api/users/{id}/reject`  | ADMIN               | Reject user registration         |
|   8 | PUT    | `/api/users/{id}/role`    | ADMIN               | Update user role                 |

## 5. Ticket Management APIs

**Controller:** TicketController

**Base Path:** `/api/tickets`

| No. | Method | Endpoint                                         | Access                  | Description                               |
| --: | ------ | ------------------------------------------------ | ----------------------- | ----------------------------------------- |
|   1 | GET    | `/api/tickets`                                   | Role-scoped             | Retrieve tickets according to user role   |
|   2 | GET    | `/api/tickets/search`                            | ADMIN                   | Search, filter, sort and paginate tickets |
|   3 | GET    | `/api/tickets/{id}`                              | Role-scoped             | Retrieve ticket details                   |
|   4 | GET    | `/api/tickets/number/{ticketNumber}`             | Role-scoped             | Retrieve ticket using ticket number       |
|   5 | GET    | `/api/tickets/status/{status}`                   | Role-scoped             | Filter tickets by status                  |
|   6 | GET    | `/api/tickets/priority/{priority}`               | Role-scoped             | Filter tickets by priority                |
|   7 | POST   | `/api/tickets`                                   | REQUESTER               | Create a support ticket                   |
|   8 | POST   | `/api/tickets/{ticketId}/assign/{agentId}`       | ADMIN                   | Assign ticket to an agent                 |
|   9 | PUT    | `/api/tickets/{ticketId}/status?status={status}` | ADMIN or assigned AGENT | Update ticket status                      |

### Ticket Search Parameters

The advanced search endpoint supports:

| Parameter     | Description             | Default       |
| ------------- | ----------------------- | ------------- |
| keyword       | Search keyword          | Not specified |
| status        | Filter by ticket status | Not specified |
| priority      | Filter by priority      | Not specified |
| categoryId    | Filter by category      | Not specified |
| startDate     | Filter from date        | Not specified |
| endDate       | Filter until date       | Not specified |
| page          | Page number             | 0             |
| size          | Records per page        | 10            |
| sortBy        | Sorting field           | createdAt     |
| sortDirection | Sorting direction       | DESC          |

Example:

```http
GET /api/tickets/search?status=OPEN&priority=HIGH&page=0&size=10
```

## 6. Comment APIs

**Controller:** CommentController

**Base Path:** `/api/comments`

| No. | Method | Endpoint                          | Access                                        | Description                    |
| --: | ------ | --------------------------------- | --------------------------------------------- | ------------------------------ |
|   1 | GET    | `/api/comments`                   | Subject to global security                    | Retrieve all comments          |
|   2 | GET    | `/api/comments/{id}`              | Subject to global security                    | Retrieve comment by ID         |
|   3 | POST   | `/api/comments/ticket/{ticketId}` | Subject to global security and service checks | Add comment to a ticket        |
|   4 | GET    | `/api/comments/ticket/{ticketId}` | Subject to global security and service checks | Retrieve comments for a ticket |

The authenticated user's ID is used when creating or retrieving ticket comments.

## 7. Attachment APIs

**Controller:** AttachmentController

**Base Path:** `/api/attachments`

| No. | Method | Endpoint                             | Access                                    | Description                   |
| --: | ------ | ------------------------------------ | ----------------------------------------- | ----------------------------- |
|   1 | POST   | `/api/attachments/ticket/{ticketId}` | Authenticated user; service authorization | Upload attachment to a ticket |
|   2 | GET    | `/api/attachments/ticket/{ticketId}` | Authenticated user; service authorization | Retrieve ticket attachments   |
|   3 | GET    | `/api/attachments/{id}/download`     | Authenticated user; service authorization | Download an attachment        |

### Attachment Upload

The upload endpoint accepts:

- Content type: `multipart/form-data`
- Request parameter: `file`
- Ticket ID: URL path variable

The application validates file extensions and file size.

The configured maximum file size is 10 MB.

## 8. Notification APIs

**Controller:** NotificationController

**Base Path:** `/api/notifications`

| No. | Method | Endpoint                                   | Access             | Description                             |
| --: | ------ | ------------------------------------------ | ------------------ | --------------------------------------- |
|   1 | GET    | `/api/notifications`                       | Authenticated user | Retrieve logged-in user's notifications |
|   2 | GET    | `/api/notifications/unread-count`          | Authenticated user | Retrieve unread notification count      |
|   3 | PUT    | `/api/notifications/{notificationId}/read` | Authenticated user | Mark individual notification as read    |
|   4 | PUT    | `/api/notifications/read-all`              | Authenticated user | Mark all notifications as read          |

Notifications are retrieved using the authenticated user's ID.

## 9. Ticket History APIs

**Controller:** TicketHistoryController

**Base Path:** `/api/ticket-history`

**Access:** ADMIN only.

| No. | Method | Endpoint                                | Description                           |
| --: | ------ | --------------------------------------- | ------------------------------------- |
|   1 | GET    | `/api/ticket-history`                   | Retrieve all ticket history records   |
|   2 | GET    | `/api/ticket-history/{id}`              | Retrieve history record by ID         |
|   3 | GET    | `/api/ticket-history/ticket/{ticketId}` | Retrieve complete history of a ticket |

These APIs provide audit information about ticket status and assignment changes.

## 10. SLA Policy APIs

**Controller:** SlaPolicyController

**Base Path:** `/api/sla-policies`

| No. | Method | Endpoint                                | Access                     | Description                     |
| --: | ------ | --------------------------------------- | -------------------------- | ------------------------------- |
|   1 | GET    | `/api/sla-policies`                     | Subject to global security | Retrieve all SLA policies       |
|   2 | GET    | `/api/sla-policies/{id}`                | Subject to global security | Retrieve SLA policy by ID       |
|   3 | GET    | `/api/sla-policies/priority/{priority}` | Subject to global security | Retrieve SLA policy by priority |
|   4 | POST   | `/api/sla-policies`                     | ADMIN                      | Create SLA policy               |
|   5 | PUT    | `/api/sla-policies/{id}`                | ADMIN                      | Update SLA policy               |
|   6 | DELETE | `/api/sla-policies/{id}`                | ADMIN                      | Delete SLA policy               |

## 11. Category APIs

**Controller:** CategoryController

**Base Path:** `/api/categories`

| No. | Method | Endpoint               | Access                     | Description             |
| --: | ------ | ---------------------- | -------------------------- | ----------------------- |
|   1 | GET    | `/api/categories`      | Subject to global security | Retrieve all categories |
|   2 | GET    | `/api/categories/{id}` | Subject to global security | Retrieve category by ID |
|   3 | POST   | `/api/categories`      | Subject to global security | Create a new category   |

## 12. Role APIs

**Controller:** RoleController

**Base Path:** `/api/roles`

| No. | Method | Endpoint          | Access                     | Description         |
| --: | ------ | ----------------- | -------------------------- | ------------------- |
|   1 | GET    | `/api/roles`      | Subject to global security | Retrieve all roles  |
|   2 | GET    | `/api/roles/{id}` | Subject to global security | Retrieve role by ID |
|   3 | POST   | `/api/roles`      | Subject to global security | Create a new role   |

## 13. Email API

**Controller:** EmailController

| No. | Method | Endpoint                     | Access                     | Description       |
| --: | ------ | ---------------------------- | -------------------------- | ----------------- |
|   1 | GET    | `/api/email/test?to={email}` | Subject to global security | Send a test email |

This endpoint invokes the EmailService to send a test notification to the supplied recipient.

**Production note:** Review whether this test endpoint should be restricted to ADMIN or disabled in production.

## 14. API Endpoint Summary

| Controller               | Number of Endpoints |
| ------------------------ | ------------------: |
| AuthenticationController |                   3 |
| UserController           |                   8 |
| TicketController         |                   9 |
| CommentController        |                   4 |
| AttachmentController     |                   3 |
| NotificationController   |                   4 |
| TicketHistoryController  |                   3 |
| SlaPolicyController      |                   6 |
| CategoryController       |                   3 |
| RoleController           |                   3 |
| EmailController          |                   1 |
| **Total**                |              **47** |

## 15. HTTP Methods Used

| HTTP Method | Purpose                           |
| ----------- | --------------------------------- |
| GET         | Retrieve application data         |
| POST        | Create records or submit requests |
| PUT         | Update existing records           |
| DELETE      | Delete records                    |

## 16. Common HTTP Status Codes

The application uses HTTP status codes to communicate request results.

| Status Code | Meaning                           |
| ----------- | --------------------------------- |
| 200         | Request successful                |
| 201         | Resource created                  |
| 400         | Bad request or validation failure |
| 401         | Unauthorized                      |
| 403         | Forbidden                         |
| 404         | Resource not found                |
| 409         | Conflict                          |
| 500         | Internal server error             |

Actual response codes depend on the individual endpoint and exception handling.

## 17. API Security

The backend uses:

- JWT authentication.
- Spring Security.
- Role-based authorization.
- BCrypt password hashing.
- Request validation.
- DTO-based responses for selected APIs.
- Service-level ownership and authorization checks for relevant operations.

Protected API access is enforced by the backend, not merely by frontend navigation restrictions.

## 18. Conclusion

The application provides REST APIs for all major IT service desk operations.

The 11 controllers expose 47 endpoint mappings covering authentication, user management, ticket management, comments, attachments, notifications, audit history, SLA policies, categories, roles and email testing.

These APIs connect the React frontend with the Spring Boot backend and PostgreSQL database.
