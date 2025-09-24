import React from 'react'
import {createBrowserRouter, RouterProvider} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Jobs from './pages/Jobs'
import JobDetails from './pages/JobDetails'
import RecuriterDashboard from './pages/RecuriterDashboard'
import StudentDashboard from './pages/StudentDashboard'
import ProfileStudent from './pages/ProfileStudent'
import AppliedApplications from './pages/AppliedApplications'
const App = () => {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <Home />,
    },
    {
      path: '/login',
      element: <Login />,
    },
    {
      path: '/register',
      element: <Register />,
    },
    {
      path: '/student/dashboard/jobs',
      element: <Jobs />,
    },
    {
      path: '/jobs/:id',
      element: <JobDetails />,
    },
    {
      path: '/recruiter/dashboard',
      element: <RecuriterDashboard />,
    },
    {
      path: '/student/dashboard',
      element: <StudentDashboard />,
    },
    {
      path: '/student/dashboard/profile',
      element: <ProfileStudent/>
    },
    {
      path: '/student/dashboard/applications',
      element: <AppliedApplications/>
    }
    
  ])
  return (
    <div>
     <RouterProvider router={router} />
    </div>
  )
}

export default App