import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, User, Code } from 'lucide-react';

const ProjectCard = ({ project }) => {
return (
<div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition duration-300 hover:shadow-xl">
 {project.imageUrl && (
 <div className="h-48 w-full bg-gray-200 flex items-center justify-center text-gray-500">
 
 </div>
 )}
 <div className="p-5">
 <h3 className="text-xl font-bold text-indigo-700 mb-2">{project.title}</h3>
 <p className="text-slate-600 text-sm mb-4 line-clamp-3">{project.description}</p>
 
 <div className="flex items-center text-sm text-slate-500 mb-4">
 <User size={16} className="mr-2 text-blue-500" />
 <Link to={`/portfolio/${project.authorId}`} className="font-medium hover:text-blue-700 transition duration-150">
 {project.authorName}
 </Link>
 </div>

 {project.link && (
 <a 
 href={project.link} 
 target="_blank" 
 rel="noopener noreferrer" 
 className="inline-flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium"
 >
 Посмотреть проект <ExternalLink size={16} className="ml-1" />
 </a>
 )}
 </div>
</div>
);
};

export default ProjectCard;