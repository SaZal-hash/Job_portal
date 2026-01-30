# Admin Dashboard

This is the admin dashboard for the job portal application. It runs on port 3000 and provides comprehensive management capabilities for the job portal.

## Features

- **Dashboard Overview**: View statistics and recent activity
- **User Management**: Manage job seekers and recruiters
- **Job Management**: Review and manage job postings
- **Company Management**: Manage registered companies
- **Application Management**: Review job applications

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend server running on port 3001

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The admin dashboard will be available at `http://localhost:3000`

## Admin Access

To access the admin dashboard, you need an admin account. The admin user should have:
- Email and password
- Role set to 'admin' in the database

## API Endpoints

The admin dashboard communicates with the backend API at `http://localhost:3001/api/v1/admin/`:

- `POST /login` - Admin login
- `GET /stats` - Get dashboard statistics
- `GET /users` - Get all users
- `PATCH /users/:id/status` - Update user status
- `DELETE /users/:id` - Delete user
- `GET /jobs` - Get all jobs
- `PATCH /jobs/:id/status` - Update job status
- `DELETE /jobs/:id` - Delete job
- `GET /companies` - Get all companies
- `PATCH /companies/:id/status` - Update company status
- `DELETE /companies/:id` - Delete company
- `GET /applications` - Get all applications
- `PATCH /applications/:id/status` - Update application status
- `DELETE /applications/:id` - Delete application

## Technologies Used

- React 18
- Redux Toolkit
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React (Icons)

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   └── Login.jsx
│   ├── Dashboard.jsx
│   ├── Users.jsx
│   ├── Jobs.jsx
│   ├── Companies.jsx
│   ├── Applications.jsx
│   ├── Sidebar.jsx
│   └── ProtectedRoute.jsx
├── redux/
│   ├── store.js
│   ├── authSlice.js
│   ├── userSlice.js
│   ├── jobSlice.js
│   ├── companySlice.js
│   └── applicationSlice.js
└── App.jsx
```

## Security

- Protected routes require authentication
- JWT tokens are used for authentication
- Admin role verification on backend
- Secure API communication

## Development

The admin dashboard is built with modern React practices:
- Functional components with hooks
- Redux for state management
- Responsive design with Tailwind CSS
- Clean and maintainable code structure
