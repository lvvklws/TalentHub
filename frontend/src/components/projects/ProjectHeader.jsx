import { Link } from 'react-router-dom';
import { 
  CubeIcon, 
  GlobeAltIcon, 
  CodeBracketIcon,
  LockClosedIcon,
  LockOpenIcon
} from '@heroicons/react/24/outline';

const ProjectHeader = ({ project, isOwner }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Cover Image */}
      <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative">
        {project.coverImage ? (
          <img
            src={`http://localhost:5000${project.coverImage}`}
            alt={project.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <CubeIcon className="h-24 w-24 text-white opacity-30" />
          </div>
        )}
      </div>

      <div className="px-6 pb-6">
        <div className="flex items-start -mt-12">
          {/* Project Icon */}
          <div className="relative">
            {project.icon ? (
              <img
                src={`http://localhost:5000${project.icon}`}
                alt={project.name}
                className="h-24 w-24 rounded-xl border-4 border-white bg-white object-cover shadow-lg"
              />
            ) : (
              <div className="h-24 w-24 rounded-xl border-4 border-white bg-blue-100 flex items-center justify-center shadow-lg">
                <CubeIcon className="h-12 w-12 text-blue-600" />
              </div>
            )}
            
            {/* Public/Private Badge */}
            <div className="absolute -top-2 -right-2">
              {project.isPublic ? (
                <div className="bg-green-500 text-white p-1.5 rounded-full shadow-lg" title="Публичный проект">
                  <LockOpenIcon className="h-4 w-4" />
                </div>
              ) : (
                <div className="bg-yellow-500 text-white p-1.5 rounded-full shadow-lg" title="Приватный проект">
                  <LockClosedIcon className="h-4 w-4" />
                </div>
              )}
            </div>
          </div>

          {/* Project Info */}
          <div className="ml-4 pt-12 flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <div className="flex items-center mt-1">
              <Link 
                to={`/profile/${project.user?.username}`}
                className="text-sm text-gray-500 hover:text-blue-600 hover:underline"
              >
                by @{project.user?.username}
              </Link>
            </div>
          </div>
        </div>

        {/* Project Links */}
        {(project.githubUrl || project.websiteUrl) && (
          <div className="mt-4 flex space-x-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-sm text-gray-600 hover:text-gray-900"
              >
                <CodeBracketIcon className="h-5 w-5 mr-1" />
                GitHub
              </a>
            )}
            {project.websiteUrl && (
              <a
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-sm text-gray-600 hover:text-gray-900"
              >
                <GlobeAltIcon className="h-5 w-5 mr-1" />
                Веб-сайт
              </a>
            )}
          </div>
        )}

        {/* Description */}
        {project.description && (
          <div className="mt-4">
            <p className="text-gray-700">{project.description}</p>
          </div>
        )}

        {/* Stats */}
        <div className="mt-6 flex space-x-6 border-t border-gray-100 pt-4">
          <div className="text-center">
            <div className="text-xl font-semibold text-gray-900">
              {project._count?.releases || 0}
            </div>
            <div className="text-sm text-gray-500">Релизы</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-semibold text-gray-900">
              {project._count?.posts || 0}
            </div>
            <div className="text-sm text-gray-500">Посты</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-semibold text-gray-900">
              {project.releases?.reduce((acc, rel) => acc + (rel.downloadCount || 0), 0) || 0}
            </div>
            <div className="text-sm text-gray-500">Скачивания</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectHeader;