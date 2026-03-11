const StatsCards = ({ stats }) => {
  const cards = [
    {
      title: 'Пользователи',
      value: stats?.users?.total || 0,
      change: `+${stats?.users?.newToday || 0} сегодня`,
      icon: '👥',
      color: 'blue'
    },
    {
      title: 'Проекты',
      value: stats?.content?.projects || 0,
      change: `+${stats?.content?.newProjects || 0} сегодня`,
      icon: '📦',
      color: 'green'
    },
    {
      title: 'Посты',
      value: stats?.content?.posts || 0,
      change: `+${stats?.content?.newPosts || 0} сегодня`,
      icon: '📝',
      color: 'purple'
    },
    {
      title: 'Жалобы',
      value: stats?.moderation?.pendingReports || 0,
      change: `${stats?.moderation?.resolvedToday || 0} решено сегодня`,
      icon: '🚩',
      color: 'red'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.change}</p>
            </div>
            <div className={`text-4xl`}>{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;