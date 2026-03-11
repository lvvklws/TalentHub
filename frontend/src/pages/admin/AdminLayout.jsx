import { Outlet, NavLink } from 'react-router-dom';
import {
  HomeIcon,
  UsersIcon,
  FlagIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Дашборд', href: '/admin', icon: HomeIcon, end: true },
  { name: 'Пользователи', href: '/admin/users', icon: UsersIcon },
  { name: 'Жалобы', href: '/admin/reports', icon: FlagIcon },
  { name: 'Статистика', href: '/admin/statistics', icon: ChartBarIcon },
  { name: 'Логи', href: '/admin/logs', icon: ClipboardDocumentListIcon },
];

const AdminLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 fixed h-full bg-white shadow-sm border-r border-gray-200">
          <div className="p-6">
            <h1 className="text-xl font-bold text-blue-600">Admin Panel</h1>
          </div>
          
          <nav className="mt-6">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50 border-r-4 border-blue-600'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                  }`
                }
              >
                <item.icon className="h-5 w-5 mr-3" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="ml-64 flex-1 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;