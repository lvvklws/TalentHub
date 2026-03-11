import { useStatistics } from '../../hooks/useAdmin';
import StatsCards from '../../components/admin/StatsCards';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Link } from 'react-router-dom';
import { ArrowTrendingUpIcon, UserGroupIcon, DocumentTextIcon, FlagIcon } from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { data: stats, isLoading } = useStatistics();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const quickActions = [
    {
      title: 'Новые жалобы',
      value: stats?.moderation?.pendingReports || 0,
      icon: FlagIcon,
      color: 'yellow',
      link: '/admin/reports'
    },
    {
      title: 'Новые пользователи',
      value: stats?.users?.newToday || 0,
      icon: UserGroupIcon,
      color: 'green',
      link: '/admin/users?filter=new'
    },
    {
      title: 'Активные сегодня',
      value: stats?.users?.activeToday || 0,
      icon: ArrowTrendingUpIcon,
      color: 'blue',
      link: '/admin/statistics'
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Дашборд</h1>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Быстрые действия</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.link}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{action.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{action.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-${action.color}-100`}>
                  <action.icon className={`h-6 w-6 text-${action.color}-600`} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Последние действия</h2>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-gray-500 text-center py-8">
            Здесь будет отображаться последняя активность
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;