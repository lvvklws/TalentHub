import { useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Tab } from '@headlessui/react';
import { useAuth } from '../context/AuthContext';
import { 
  useProfile, 
  useAddExperience, 
  useUpdateExperience, 
  useDeleteExperience,
  useAddSkills,
  useRemoveSkill
} from '../hooks/useProfile';
import { useUserPosts } from '../hooks/usePosts';
import ProfileHeader from '../components/profile/ProfileHeader';
import ExperienceList from '../components/profile/ExperienceList';
import SkillsList from '../components/profile/SkillsList';
import PostCard from '../components/posts/PostCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { CubeIcon } from '@heroicons/react/24/outline';


function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

const Profile = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState(0);

  // 1. ВСЕ ХУКИ ВЫЗЫВАЮТСЯ ЗДЕСЬ, БЕЗ УСЛОВИЙ
  // Для useProfile передаём username, но он не выполнится, если username = null
  const safeUsername = username === 'edit' ? null : username;
  
  const { data: profile, isLoading: profileLoading } = useProfile(safeUsername);
  
  const { 
    data: postsData, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage,
    isLoading: postsLoading 
  } = useUserPosts(profile?.id, {
    enabled: !!profile?.id
  });

  const addExperienceMutation = useAddExperience(safeUsername);
  const updateExperienceMutation = useUpdateExperience(safeUsername);
  const deleteExperienceMutation = useDeleteExperience(safeUsername);
  const addSkillsMutation = useAddSkills(safeUsername);
  const removeSkillMutation = useRemoveSkill(safeUsername);

  // 2. ТЕПЕРЬ, ПОСЛЕ ВСЕХ ХУКОВ, МОЖНО ДЕЛАТЬ УСЛОВНЫЙ ВОЗВРАТ
  if (username === 'edit') {
    return <Navigate to="/profile/edit" replace />;
  }

  // 3. Если профиль ещё грузится
  if (profileLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // 4. Если профиль не найден
  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Пользователь не найден</p>
      </div>
    );
  }

  const isOwner = user?.id === profile?.id;
  const posts = postsData?.pages?.flatMap(page => page) || [];

  const tabs = [
    { name: 'Посты', count: profile?._count?.posts || 0 },
    { name: 'Проекты', count: profile?._count?.projects || 0 },
    { name: 'Опыт', count: profile?.experiences?.length || 0 },
    { name: 'Навыки', count: profile?.skills?.length || 0 },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <ProfileHeader 
        profile={profile} 
        isOwner={isOwner}
      />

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
            {/* Posts Tab */}
            <Tab.Panel>
              {postsLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner />
                </div>
              ) : posts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
                  <p className="text-gray-500">
                    {isOwner ? 'У вас пока нет постов' : 'У пользователя пока нет постов'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                  
                  {hasNextPage && (
                    <div className="text-center">
                      <Button
                        variant="outline"
                        onClick={() => fetchNextPage()}
                        loading={isFetchingNextPage}
                      >
                        Загрузить еще
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Tab.Panel>

{/* Projects Tab */}
<Tab.Panel>
  {profile.projects && profile.projects.length > 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {profile.projects.map((project) => (
        <Link 
          key={project.id} 
          to={`/projects/${project.id}`}
          className="block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
        >
          <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 relative">
            {project.coverImage ? (
              <img
                src={`http://localhost:5000${project.coverImage}`}
                alt={project.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <CubeIcon className="h-12 w-12 text-white opacity-30" />
              </div>
            )}
            
            {/* Project Icon */}
            {project.icon && (
              <div className="absolute -bottom-6 left-4">
                <img
                  src={`http://localhost:5000${project.icon}`}
                  alt={project.name}
                  className="h-12 w-12 rounded-lg border-4 border-white bg-white"
                />
              </div>
            )}
          </div>

          <div className="p-4 pt-8">
            <h3 className="font-semibold text-gray-900">{project.name}</h3>
            {project.description && (
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {project.description}
              </p>
            )}
            
            <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
              <div className="flex space-x-3">
                <span>📦 {project._count?.releases || 0}</span>
                <span>📝 {project._count?.posts || 0}</span>
              </div>
              <span>{project.isPublic ? '🌐 Публичный' : '🔒 Приватный'}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  ) : (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-gray-500 text-center py-8">
        {isOwner ? 'У вас пока нет проектов' : 'У пользователя пока нет проектов'}
      </p>
      {isOwner && (
        <div className="text-center">
          <Link to="/projects/create">
            <Button variant="primary" size="sm">
              Создать первый проект
            </Button>
          </Link>
        </div>
      )}
    </div>
  )}
</Tab.Panel>

            {/* Experience Tab */}
            <Tab.Panel>
              <ExperienceList
                experiences={profile.experiences || []}
                isOwner={isOwner}
                onAdd={(data) => addExperienceMutation.mutate(data)}
                onEdit={(id, data) => updateExperienceMutation.mutate({ id, data })}
                onDelete={(id) => deleteExperienceMutation.mutate(id)}
              />
            </Tab.Panel>

            {/* Skills Tab */}
            <Tab.Panel>
              <SkillsList
                skills={profile.skills || []}
                isOwner={isOwner}
                onAdd={(skills) => addSkillsMutation.mutate(skills)}
                onRemove={(skillId) => removeSkillMutation.mutate(skillId)}
              />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default Profile;