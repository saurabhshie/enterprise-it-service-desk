# Database Schema and Relationships

## 1. Introduction

The Enterprise IT Service Desk & Ticket Management System uses PostgreSQL as its relational database.

**Database Name:** `itsm_service_desk`

The database stores user accounts, roles, support tickets, ticket comments, attachments, notifications, SLA policies and ticket activity history.

Spring Data JPA and Hibernate are used by the backend to interact with the database.

## 2. Database Tables

The application contains the following 10 main database tables:

| No. | Table Name            | Purpose                                   |
| --: | --------------------- | ----------------------------------------- |
|   1 | users                 | Stores user account information           |
|   2 | roles                 | Stores application roles                  |
|   3 | categories            | Stores ticket categories                  |
|   4 | tickets               | Stores support ticket information         |
|   5 | comments              | Stores ticket comments                    |
|   6 | attachments           | Stores ticket attachment metadata         |
|   7 | notifications         | Stores user notifications                 |
|   8 | ticket_history        | Stores ticket activity and change history |
|   9 | sla_policies          | Stores SLA configuration                  |
|  10 | password_reset_tokens | Stores password-reset token information   |

## 3. Table Descriptions

### 3.1 users

Stores application user information.

Main responsibilities:

- Store user account details.
- Associate users with roles.
- Maintain account approval and active status.
- Identify ticket creators and assigned agents.

Relationship:

- Each user is associated with a role.
- Users can create tickets.
- Users can be assigned tickets.
- Users can add comments and upload attachments.
- Users can receive notifications.
- Users can perform recorded ticket history actions.
- Users can have password-reset tokens.

### 3.2 roles

Stores application role information.

The application supports:

- ADMIN
- AGENT
- REQUESTER

Relationship:

- One role can be associated with multiple users.

### 3.3 categories

Stores available ticket categories.

Seeded categories:

1. HARDWARE
2. SOFTWARE
3. NETWORK
4. EMAIL
5. SECURITY
6. OTHER

Relationship:

- One category can be associated with multiple tickets.

### 3.4 tickets

Stores support ticket information.

Main responsibilities:

- Store ticket number and title.
- Store description, priority and status.
- Identify ticket creator.
- Identify assigned agent.
- Associate tickets with categories.
- Associate tickets with SLA policies.
- Maintain response and resolution SLA information.

Relationships:

- Each ticket has a creator from the users table.
- A ticket can have an assigned user.
- A ticket belongs to a category.
- A ticket can be associated with an SLA policy.
- A ticket can have comments, attachments, notifications and history records.

### 3.5 comments

Stores communication related to support tickets.

Relationships:

- Each comment belongs to a ticket.
- Each comment is associated with a user.

### 3.6 attachments

Stores uploaded ticket attachment information.

Relationships:

- Each attachment belongs to a ticket.
- Each attachment records its uploader through the users table.

### 3.7 notifications

Stores notification information for users.

Relationships:

- Each notification belongs to a user.
- A notification can be associated with a ticket.

### 3.8 ticket_history

Maintains ticket activity and audit information.

It records information such as:

- Ticket status changes.
- Previous and new assignment information.
- User responsible for the change.

Relationships:

- Each history record belongs to a ticket.
- The changed-by user is associated with the users table.
- Previous and new assigned users are associated with the users table where applicable.

### 3.9 sla_policies

Stores Service Level Agreement configurations.

The application includes priority-based policies for:

- LOW
- MEDIUM
- HIGH
- CRITICAL

Policies define response and resolution targets.

Relationship:

- An SLA policy can be associated with multiple tickets.

### 3.10 password_reset_tokens

Stores password-reset token information.

Main responsibilities:

- Associate reset tokens with users.
- Store hashed reset tokens.
- Maintain expiration information.
- Track token usage.

Relationship:

- Each password-reset token is associated with a user.

## 4. Foreign Key Relationships

The following relationships were verified from the PostgreSQL database.

| No. | Child Table           | Foreign Key     | Referenced Table | Referenced Column |
| --: | --------------------- | --------------- | ---------------- | ----------------- |
|   1 | attachments           | ticket_id       | tickets          | ticket_id         |
|   2 | attachments           | uploaded_by     | users            | user_id           |
|   3 | comments              | ticket_id       | tickets          | ticket_id         |
|   4 | comments              | user_id         | users            | user_id           |
|   5 | notifications         | ticket_id       | tickets          | ticket_id         |
|   6 | notifications         | user_id         | users            | user_id           |
|   7 | password_reset_tokens | user_id         | users            | user_id           |
|   8 | ticket_history        | changed_by      | users            | user_id           |
|   9 | ticket_history        | new_assigned_to | users            | user_id           |
|  10 | ticket_history        | old_assigned_to | users            | user_id           |
|  11 | ticket_history        | ticket_id       | tickets          | ticket_id         |
|  12 | tickets               | assigned_to     | users            | user_id           |
|  13 | tickets               | category_id     | categories       | category_id       |
|  14 | tickets               | created_by      | users            | user_id           |
|  15 | tickets               | sla_id          | sla_policies     | sla_id            |
|  16 | users                 | role_id         | roles            | role_id           |

**Total verified foreign-key relationships: 16**

## 5. Relationship Summary

The main database relationships are:

- Roles → Users: One-to-Many.
- Users → Tickets (creator): One-to-Many.
- Users → Tickets (assigned agent): One-to-Many.
- Categories → Tickets: One-to-Many.
- SLA Policies → Tickets: One-to-Many.
- Tickets → Comments: One-to-Many.
- Users → Comments: One-to-Many.
- Tickets → Attachments: One-to-Many.
- Users → Attachments: One-to-Many.
- Users → Notifications: One-to-Many.
- Tickets → Notifications: One-to-Many.
- Tickets → Ticket History: One-to-Many.
- Users → Ticket History: One-to-Many through the changed-by and assignment references.
- Users → Password Reset Tokens: One-to-One or One-to-Many depending on the entity and database constraint configuration.

## 6. SLA Policy Seed Information

The following SLA targets were configured in the application:

| Priority | Response Target (Minutes) | Resolution Target (Minutes) |
| -------- | ------------------------: | --------------------------: |
| LOW      |                       480 |                        2880 |
| MEDIUM   |                       240 |                        1440 |
| HIGH     |                        60 |                         480 |
| CRITICAL |                        15 |                         120 |

The backend uses these policies to calculate ticket response and resolution deadlines.

## 7. Database Architecture Summary

The database follows a relational design.

The `users`, `roles`, `categories` and `sla_policies` tables provide core application information.

The `tickets` table connects users, categories and SLA policies.

Supporting tables such as `comments`, `attachments`, `notifications` and `ticket_history` maintain ticket-related information.

The `password_reset_tokens` table supports secure password-reset functionality.

## 8. Conclusion

The PostgreSQL database provides structured storage for the Enterprise IT Service Desk & Ticket Management System.

Foreign-key relationships maintain referential integrity between users, tickets, roles, categories, SLA policies and supporting records.
