import { useStatistics } from '../../hooks/useAdmin';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  ChartBarIcon,
  UserGroupIcon,
  CubeIcon,
  DocumentTextIcon,
  ChatBubbleLeftIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

const Statistics = () => {
  const { data: stats, isLoading } = useStatistics();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const sections = [
    {
      title: 'Пользователи',
      icon: UserGroupIcon,
      color: 'blue',
      stats: [
        { label: 'Всего', value: stats?.users?.total || 0 },
        { label: 'За сегодня', value: stats?.users?.newToday || 0 },
        { label: 'За неделю', value: stats?.users?.newWeek || 0 },
        { label: 'За месяц', value: stats?.users?.newMonth || 0 },
        { label: 'Заблокировано', value: stats?.users?.blocked || 0 },
        { label: 'Активных сегодня', value: stats?.users?.activeToday || 0 },
      ]
    },
    {
      title: 'Контент',
      icon: DocumentTextIcon,
      color: 'green',
      stats: [
        { label: 'Проекты', value: stats?.content?.projects || 0 },
        { label: 'Посты', value: stats?.content?.posts || 0 },
        { label: 'Комментарии', value: stats?.content?.comments || 0 },
        { label: 'Релизы', value: stats?.content?.releases || 0 },
        { label: 'Скачивания', value: stats?.content?.downloads || 0 },
      ]
    },
    {
      title: 'Модерация',
      icon: ChartBarIcon,
      color: 'purple',
      stats: [
        { label: 'Ожидают жалоб', value: stats?.moderation?.pendingReports || 0 },
      ]
    }
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Статистика</h1>

      <div className="space-y-8">
        {sections.map((section) => (
          <div key={section.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <section.icon className={`h-6 w-6 text-${section.color}-600 mr-2`} />
              <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {section.stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Statistics;