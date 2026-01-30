import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import Navbar from './components/shared/Navbar'
import Login from './components/auth/Login'
import Signup from './components/auth/Signup'
import Home from './components/Home'
import Jobs from './components/Jobs'
import Browse from './components/Browse'
import Profile from './components/Profile'
import JobDescription from './components/JobDescription'
import Companies from './components/admin/Companies'
import CompanyCreate from './components/admin/CompanyCreate'
import CompanySetup from './components/admin/CompanySetup'
import AdminJobs from "./components/admin/AdminJobs";
import PostJob from './components/admin/PostJob'
import Applicants from './components/admin/Applicants'
import ProtectedRoute from './components/ProtectedRoute'
import RecruiterProtectedRoute from './components/RecruiterProtectedRoute'



const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/signup',
    element: <Signup />
  },
  {
    path: "/jobs",
    element: <Jobs />
  },
  {
    path: "/description/:id",
    element: <JobDescription />
  },
  {
    path: "/browse",
    element: <Browse />
  },
  {
    path: "/profile",
    element: <ProtectedRoute><Profile /></ProtectedRoute>
  },
  // Admin routes without layout
  {
    path: '/admin/companies',
    element: <RecruiterProtectedRoute><Companies /></RecruiterProtectedRoute>
  },
  {
    path: '/admin/companies/create',
    element: <RecruiterProtectedRoute><CompanyCreate /></RecruiterProtectedRoute>
  },
  {
    path: '/admin/companies/:id',
    element: <RecruiterProtectedRoute><CompanySetup /></RecruiterProtectedRoute>
  },
  {
    path: '/admin/jobs',
    element: <RecruiterProtectedRoute><AdminJobs /></RecruiterProtectedRoute>
  },
  {
    path: '/admin/jobs/create',
    element: <RecruiterProtectedRoute><PostJob /></RecruiterProtectedRoute>
  },
  {
    path: '/admin/jobs/:id/applicants',
    element: <RecruiterProtectedRoute><Applicants /></RecruiterProtectedRoute>
  },

])
function App() {

  return (
    <div>
      <RouterProvider router={appRouter} />
    </div>
  )
}

export default App
