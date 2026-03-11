import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Tab } from '@headlessui/react';
import { useAuth } from '../context/AuthContext';
import { useProject, useDeleteProject } from '../hooks/useProjects';
import { useProjectReleases } from '../hooks/useReleases';
import { useProjectPosts } from '../hooks/usePosts';
import ProjectHeader from '../components/projects/ProjectHeader';
import ReleaseList from '../components/releases/ReleaseList';
import PostCard from '../components/posts/PostCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

const ProjectDetails = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState(0);

  // Загружаем проект
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  
  // Загружаем релизы
  const { 
    data: releasesData, 
    isLoading: releasesLoading,
    refetch: refetchReleases 
  } = useProjectReleases(projectId);
  
  // Загружаем посты проекта
  const { 
    data: postsData, 
    isLoading: postsLoading,
    refetch: refetchPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useProjectPosts(projectId);
  
  const deleteProjectMutation = useDeleteProject();

  const isOwner = user?.id === project?.userId;

  // Получаем массивы из данных
  const releases = releasesData?.posts || releasesData?.releases || [];
  const posts = postsData?.posts || [];

  const handleDelete = async () => {
    if (window.confirm('Вы уверены, что хотите удалить проект? Это действие нельзя отменить.')) {
      await deleteProjectMutation.mutateAsync(projectId);
      navigate('/projects');
    }
  };

  const handleCreatePost = () => {
    // Переходим на страницу создания поста с привязкой к проекту
    navigate('/posts/create', { state: { projectId, projectName: project?.name } });
  };

  const tabs = [
    { name: 'О проекте' },
    { name: 'Релизы', count: releases.length },
    { name: 'Посты', count: posts.length },
  ];

  if (projectLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Проект не найден</p>
        <Link to="/projects" className="text-blue-600 hover:underline mt-4 block">
          Вернуться к списку проектов
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <ProjectHeader project={project} isOwner={isOwner} />

      {/* Action Buttons for Owner */}
      {isOwner && (
        <div className="flex justify-end space-x-2 mt-4">
          <Link to={`/projects/${projectId}/edit`}>
            <Button variant="outline" size="sm" icon={<PencilIcon className="h-4 w-4" />}>
              Редактировать
            </Button>
          </Link>
          <Button
            variant="danger"
            size="sm"
            icon={<TrashIcon className="h-4 w-4" />}
            onClick={handleDelete}
            loading={deleteProjectMutation.isPending}
          >
            Удалить
          </Button>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6">
        <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
          <Tab.List className="flex space-x-1 rounded-xl bg-gray-100 p-1">
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                className={({ selected }) =>
                  classNames(
                    'w-full rounded-lg py-2.5 text-sm font-medium leading-5',
                    'focus:outline-none',
                    selected
                      ? 'bg-white text-blue-600 shadow'
                      : 'text-gray-700 hover:bg-white/[0.12] hover:text-gray-900'
                  )
                }
              >
                {tab.name} {tab.count > 0 && 
                  <span className="ml-1 text-xs bg-gray-200 px-1.5 py-0.5 rounded-full">
                    {tab.count}
                  </span>
                }
              </Tab>
            ))}
          </Tab.List>

          <Tab.Panels className="mt-4">
            {/* About Tab */}
            <Tab.Panel>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Описание</h3>
                {project.description ? (
                  <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
                ) : (
                  <p className="text-gray-500 italic">Описание отсутствует</p>
                )}

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-gray-700 hover:text-blue-600"
                    >
                      <span className="text-lg mr-2">📦</span>
                      GitHub
                    </a>
                  )}
                  {project.websiteUrl && (
                    <a
                      href={project.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-gray-700 hover:text-blue-600"
                    >
                      <span className="text-lg mr-2">🌐</span>
                      Веб-сайт
                    </a>
                  )}
                </div>
              </div>
            </Tab.Panel>

            {/* Releases Tab */}
            <Tab.Panel>
              <ReleaseList
                projectId={projectId}
                releases={releases}
                isLoading={releasesLoading}
                isOwner={isOwner}
                onReleaseCreated={refetchReleases}
              />
            </Tab.Panel>

            {/* Posts Tab */}
            <Tab.Panel>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Посты проекта</h3>
                  {isOwner && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCreatePost}
                      icon={<PlusIcon className="h-4 w-4 mr-2" />}
                    >
                      Создать пост
                    </Button>
                  )}
                </div>

                {postsLoading ? (
                  <div className="flex justify-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : posts.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    {isOwner 
                      ? 'Создайте первый пост о проекте' 
                      : 'У проекта пока нет постов'}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <PostCard 
                        key={post.id} 
                        post={post}
                        onDelete={() => refetchPosts()}
                      />
                    ))}
                    
                    {hasNextPage && (
                      <div className="text-center mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchNextPage()}
                          loading={isFetchingNextPage}
                        >
                          Загрузить еще
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default ProjectDetails;