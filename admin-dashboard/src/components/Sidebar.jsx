import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout, toggleSidebar } from '../redux/authSlice';
import { 
  Home, 
  Users, 
  Briefcase, 
  Building, 
  FileText, 
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen } = useSelector((state) => state.auth);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebarCollapse = () => {
    if (isMobile) {
      dispatch(toggleSidebar());
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  const handleMenuItemClick = (path) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (isMobile) {
      dispatch(toggleSidebar());
    } else if (window.innerWidth < 1024) { // Auto-collapse on medium screens
      setIsCollapsed(true);
    }
  };

  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: Home, 
      path: '/',
      description: 'Overview and analytics'
    },
    { 
      name: 'Users', 
      icon: Users, 
      path: '/users',
      description: 'Manage user accounts'
    },
    { 
      name: 'Jobs', 
      icon: Briefcase, 
      path: '/jobs',
      description: 'Review job postings'
    },
    { 
      name: 'Companies', 
      icon: Building, 
      path: '/companies',
      description: 'Manage companies'
    },
    { 
      name: 'Applications', 
      icon: FileText, 
      path: '/applications',
      description: 'Review applications'
    },
  ];

  return (
    <>
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-40 md:hidden">
        <MobileHeader />
      </div>
      
      {/* Sidebar */}
      <div 
        className={`bg-white shadow-lg border-r border-gray-200 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-16 md:w-20' : 'w-64'
        } fixed left-0 top-0 h-full z-30 ${
          isMobile && !isSidebarOpen ? '-translate-x-full' : 'translate-x-0'
        }`}
        style={{
          top: isMobile ? '4rem' : '0',
          height: isMobile ? 'calc(100vh - 4rem)' : '100vh',
          transitionProperty: 'transform, width',
        }}
      >
      {/* Toggle Button */}
      <button 
        onClick={toggleSidebarCollapse}
        className="absolute -right-3 top-6 bg-white p-1.5 rounded-full shadow-md border border-gray-200 hover:bg-gray-50 z-10"
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronLeft className="h-4 w-4 text-gray-600" />
        )}
      </button>

      {/* Logo/Brand */}
      <div className={`p-4 border-b border-gray-200 ${isCollapsed ? 'px-3' : 'px-6'}`}>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-lg font-bold text-gray-900 whitespace-nowrap">Admin Panel</h1>
              <p className="text-xs text-gray-500 whitespace-nowrap">Job Portal</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Navigation */}
      <div className="h-full flex flex-col">
        <nav className="px-2 py-4 overflow-y-auto flex-1">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <button
                  key={item.name}
                  onClick={() => handleMenuItemClick(item.path)}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2 py-3' : 'px-3 py-3'
                  } text-sm font-medium rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className={`p-2 rounded-lg transition-all duration-200 ${
                    isActive 
                      ? 'bg-blue-100 text-blue-600' 
                      : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200 group-hover:text-gray-600'
                  } ${!isCollapsed ? 'mr-3' : ''}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  {!isCollapsed && (
                    <div className="flex-1 text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className={`text-xs mt-0.5 ${
                        isActive ? 'text-blue-600' : 'text-gray-500'
                      }`}>
                        {item.description}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          
        </nav>
        <div className="mt-auto border-t border-gray-200 bg-white p-3">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center p-2' : 'px-4 py-3'
            } text-base font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200`}
          >
            <LogOut className={`h-5 w-5 ${!isCollapsed ? 'mr-3' : ''}`} />
            {!isCollapsed && 'Logout'}
          </button>
        </div>

        {/* Bottom section */}
        <div className="mt-auto border-t border-gray-200 bg-white p-3">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center p-2' : 'px-4 py-3'
            } text-base font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200`}
          >
            <LogOut className={`h-5 w-5 ${!isCollapsed ? 'mr-3' : ''}`} />
            {!isCollapsed && 'Logout'}
          </button>
        </div>
      </div>
      
      </div>

      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}
    </>
  );
};

export default Sidebar;

// Mobile Header Component
export const MobileHeader = () => {
  const dispatch = useDispatch();
  const { isSidebarOpen } = useSelector((state) => state.auth);

  return (
    <div className="w-full bg-white shadow-sm px-4 py-3 flex items-center justify-between border-b border-gray-200">
      <button 
        onClick={() => dispatch(toggleSidebar())}
        className="p-2 rounded-lg hover:bg-gray-100"
      >
        {isSidebarOpen ? (
          <X className="h-5 w-5 text-gray-600" />
        ) : (
          <Menu className="h-5 w-5 text-gray-600" />
        )}
      </button>
      <div className="flex items-center space-x-2">
        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
          <span className="text-sm font-medium text-blue-700">A</span>
        </div>
      </div>
    </div>
  );
}; 