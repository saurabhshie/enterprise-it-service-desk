# Frontend Architecture Documentation

## 1. Introduction

The frontend of the Enterprise IT Service Desk & Ticket Management System is developed using React.

It provides a user-friendly web interface through which administrators, agents and requesters can interact with the IT service desk application.

The frontend communicates with the Spring Boot backend through REST APIs and displays application data retrieved from the PostgreSQL database.

## 2. Frontend Technology Stack

| Technology   | Purpose                           |
| ------------ | --------------------------------- |
| React        | Component-based UI development    |
| JavaScript   | Frontend programming              |
| HTML5        | Web page structure                |
| CSS3         | Styling and responsive layouts    |
| React Router | Client-side navigation            |
| Axios        | HTTP communication                |
| Recharts     | Dashboard charts                  |
| Bootstrap    | UI styling support                |
| Lucide React | Icons                             |
| Vite         | Development server and build tool |
| npm          | Package management                |

## 3. Frontend Folder Structure

The frontend is maintained inside the `frontend` directory.

Main structure:

```text
frontend/
└── src/
    ├── assets/
    ├── components/
    │   ├── layout/
    │   ├── MainLayout.jsx
    │   ├── NetworkAnimation.jsx
    │   └── RegistrationAnimation.jsx
    ├── pages/
    │   ├── Agents.jsx
    │   ├── AllTickets.jsx
    │   ├── CreateTicket.jsx
    │   ├── Dashboard.jsx
    │   ├── ForgotPassword.jsx
    │   ├── Login.jsx
    │   ├── MyTickets.jsx
    │   ├── Register.jsx
    │   ├── Reports.jsx
    │   ├── ResetPassword.jsx
    │   ├── Settings.jsx
    │   ├── TicketAttachments.jsx
    │   ├── TicketDetails.jsx
    │   └── UserApprovals.jsx
    ├── App.css
    ├── App.jsx
    ├── Dashboard.css
    ├── index.css
    └── main.jsx
```

## 4. Main Frontend Components

### 4.1 App.jsx

The main application component manages client-side routing.

It defines public and protected routes and applies role-based navigation restrictions.

### 4.2 main.jsx

The frontend entry point.

It initializes the React application and renders the App component into the root HTML element.

### 4.3 MainLayout.jsx

Provides the common application layout.

It integrates:

- Sidebar navigation.
- Topbar.
- Main content area.
- Authentication token check.

### 4.4 Sidebar.jsx

Provides navigation links according to the logged-in user's role.

### 4.5 Topbar.jsx

Provides the top navigation area, including search and notification controls.

### 4.6 Dashboard.jsx

Displays dashboard statistics and charts, including:

- Ticket summary.
- Priority distribution.
- Category-wise tickets.
- Agent workload.
- SLA performance.
- Recent tickets.

## 5. Application Pages

| Page              | Purpose                            |
| ----------------- | ---------------------------------- |
| Login             | User authentication                |
| Register          | New user registration              |
| ForgotPassword    | Request password reset             |
| ResetPassword     | Set a new password                 |
| Dashboard         | Display ticket statistics          |
| CreateTicket      | Create a support ticket            |
| MyTickets         | View personal tickets              |
| AllTickets        | View accessible tickets            |
| TicketDetails     | View and manage ticket information |
| Agents            | View agent information             |
| UserApprovals     | Approve, reject and manage users   |
| Reports           | Display reporting information      |
| Settings          | Application settings               |
| TicketAttachments | Upload and download ticket files   |

## 6. Authentication and Navigation

The frontend integrates with the backend authentication API.

After successful login, the frontend stores authentication information in browser local storage, including:

- JWT token.
- Token type.
- User email.
- User role.

The token is included in protected API requests.

The application uses React Router for navigation.

Protected routes check authentication and permitted roles before displaying restricted pages.

Backend Spring Security remains responsible for enforcing actual API authorization.

## 7. Role-Based Navigation

The frontend supports three user roles.

### ADMIN

- Dashboard.
- My Tickets.
- All Tickets.
- Agents.
- User Approvals.
- Reports.
- Settings.

### AGENT

- Dashboard.
- My Tickets.
- All Tickets.
- Settings.

### REQUESTER

- Dashboard.
- My Tickets.
- Settings.

Navigation visibility is controlled according to the stored user role.

## 8. API Integration

The frontend communicates with the backend using HTTP requests.

Main API modules include:

- Authentication.
- User management.
- Ticket management.
- Comments.
- Attachments.
- Notifications.
- Ticket history.
- SLA policies.
- Dashboard and reports.

Authenticated requests include the JWT in the Authorization header.

## 9. Ticket Management Interface

The frontend provides pages for:

- Creating support tickets.
- Viewing personal tickets.
- Viewing accessible tickets.
- Viewing ticket details.
- Assigning agents where authorized.
- Updating ticket status where authorized.
- Adding comments.
- Viewing ticket history.
- Uploading and downloading attachments.

## 10. Dashboard and Visualization

The dashboard displays backend data through cards, tables and charts.

It includes:

- Ticket statistics.
- Priority distribution donut chart.
- Category-wise ticket chart.
- Agent workload chart.
- SLA performance information.
- Recent tickets.

Recharts is used for data visualization.

## 11. Notification Interface

The notification interface allows users to:

- View notifications.
- Check unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Navigate to related tickets where available.

## 12. Responsive Design

The frontend includes responsive styling for desktop, tablet and mobile screens.

The dashboard layout adapts to smaller screen sizes to maintain readability and usability.

The application uses a consistent Soft Premium visual theme with a navy sidebar, light background, white content cards and blue/teal accents.

## 13. Build and Development

The frontend uses Vite for local development and production builds.

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Create production build:

```bash
npm run build
```

The production build output is generated in the `dist` directory.

## 14. Conclusion

The React frontend provides a responsive and role-aware user interface for the Enterprise IT Service Desk & Ticket Management System.

It integrates with the Spring Boot backend to support authentication, ticket management, SLA monitoring, notifications, reporting and file attachments.
