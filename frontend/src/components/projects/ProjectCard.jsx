import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CubeIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

const ProjectCard = ({ project }) => {
  return (
    <Link to={`/projects/${project.id}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
        {/* Cover Image */}
        <div className="h-40 bg-gradient-to-r from-blue-500 to-purple-600 relative">
          {project.coverImage ? (
            <img
              src={`http://localhost:5000${project.coverImage}`}
              alt={project.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <CubeIcon className="h-16 w-16 text-white opacity-50" />
            </div>
          )}
          
          {/* Icon */}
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
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{project.name}</h3>
              <p className="text-sm text-gray-500">
                by @{project.user?.username}
              </p>
            </div>
            {project.websiteUrl && (
              <a
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowTopRightOnSquareIcon className="h-5 w-5" />
              </a>
            )}
          </div>

          {project.description && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {project.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
            <div className="flex space-x-4">
              <span>📦 {project._count?.releases || 0} релизов</span>
              <span>📝 {project._count?.posts || 0} постов</span>
            </div>
            <span>
              {formatDistanceToNow(new Date(project.updatedAt), {
                addSuffix: true,
                locale: ru
              })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProjectCard;