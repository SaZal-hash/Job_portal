import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import { LogOut } from 'lucide-react';

const AdminLayout = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/admin/jobs', label: 'Jobs' },
    { path: '/admin/companies', label: 'Companies' },
    { path: '/admin/applicants', label: 'Applicants' },
  ];

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar - Fixed Position */}
      <div className="w-64 bg-white shadow-lg h-screen flex-shrink-0">
        <div className="h-full flex flex-col">
          <div className="p-4 border-b sticky top-0 bg-white z-10">
            <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
          </div>
          <nav className="flex-1 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-6 py-3 text-gray-600 hover:bg-gray-100 transition-colors ${
                  isActive(item.path) ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : ''
                }`}
              >
                <span className="mx-4">{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t sticky bottom-0 bg-white z-10">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                // Clear authentication state
                localStorage.removeItem('token');
                window.location.href = '/login';
              }}
            >
              <LogOut className="mr-3 h-5 w-5" />
              <span className="font-medium">Logout</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
