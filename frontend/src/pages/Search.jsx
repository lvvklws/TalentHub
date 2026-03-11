import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useSearch } from '../hooks/useSearch';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import UserCard from '../components/search/UserCard';
import ProjectCard from '../components/projects/ProjectCard';
import PostCard from '../components/posts/PostCard';
import ReleaseCard from '../components/search/ReleaseCard';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [searchType, setSearchType] = useState(searchParams.get('type') || 'all');
  const [inputValue, setInputValue] = useState(searchQuery);

  const { data, isLoading, refetch } = useSearch(searchQuery, searchType);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setSearchQuery(inputValue);
      setSearchParams({ q: inputValue, type: searchType });
    }
  };

  const handleTypeChange = (type) => {
    setSearchType(type);
    if (searchQuery) {
      setSearchParams({ q: searchQuery, type });
    }
  };

  const tabs = [
    { id: 'all', name: 'Все' },
    { id: 'users', name: 'Пользователи' },
    { id: 'projects', name: 'Проекты' },
    { id: 'posts', name: 'Посты' },
    { id: 'releases', name: 'Релизы' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Поиск</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Введите поисковый запрос..."
              icon={MagnifyingGlassIcon}
            />
          </div>
          <Button type="submit" loading={isLoading}>
            Найти
          </Button>
        </div>
      </form>

      {/* Tabs */}
      {searchQuery && (
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTypeChange(tab.id)}
                  className={`
                    py-2 px-1 border-b-2 font-medium text-sm
                    ${searchType === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  {tab.name}
                  {data?.results[tab.id]?.length > 0 && (
                    <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                      {data.results[tab.id].length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : !searchQuery ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-500">Введите поисковый запрос</p>
        </div>
      ) : !data ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-500">Ничего не найдено</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* All Results */}
          {searchType === 'all' ? (
            <>
              {/* Users */}
              {data.results.users?.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Пользователи</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.results.users.map((user) => (
                      <UserCard key={user.id} user={user} />
                    ))}
                  </div>
                </section>
              )}

              {/* Projects */}
              {data.results.projects?.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Проекты</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.results.projects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                </section>
              )}

              {/* Posts */}
              {data.results.posts?.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Посты</h2>
                  <div className="space-y-4">
                    {data.results.posts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                </section>
              )}

              {/* Releases */}
              {data.results.releases?.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Релизы</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {data.results.releases.map((release) => (
                      <ReleaseCard key={release.id} release={release} />
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            /* Specific Type Results */
            <div>
              {data.results[searchType]?.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
                  <p className="text-gray-500">Ничего не найдено</p>
                </div>
              ) : (
                <>
                  {searchType === 'users' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {data.results.users.map((user) => (
                        <UserCard key={user.id} user={user} />
                      ))}
                    </div>
                  )}
                  
                  {searchType === 'projects' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {data.results.projects.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                      ))}
                    </div>
                  )}
                  
                  {searchType === 'posts' && (
                    <div className="space-y-4">
                      {data.results.posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                      ))}
                    </div>
                  )}
                  
                  {searchType === 'releases' && (
                    <div className="grid grid-cols-1 gap-4">
                      {data.results.releases.map((release) => (
                        <ReleaseCard key={release.id} release={release} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Pagination */}
          {data.pagination && data.pagination.pages > 1 && (
            <div className="flex justify-center mt-8">
              <Button
                variant="outline"
                onClick={() => {/* handle load more */}}
              >
                Загрузить еще
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;