import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRecommendedProjects } from '../hooks/useRecommendations';
import ProjectCard from '../components/projects/ProjectCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { PlusIcon } from '@heroicons/react/24/outline';

const Projects = () => {
  const [filter, setFilter] = useState('recommended'); // 'recommended', 'popular', 'recent'
  const { data: projects, isLoading, refetch } = useRecommendedProjects(filter);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Рекомендации проектов</h1>
        <Link to="/projects/create">
          <Button icon={<PlusIcon className="h-5 w-5" />}>
            Создать проект
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setFilter('recommended')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'recommended'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Для вас
        </button>
        <button
          onClick={() => setFilter('popular')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'popular'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Популярные
        </button>
        <button
          onClick={() => setFilter('recent')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'recent'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Новые
        </button>
      </div>

      {projects?.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-500">Проектов пока нет</p>
          <p className="text-sm text-gray-400 mt-2">
            Будьте первым, кто создаст проект!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;