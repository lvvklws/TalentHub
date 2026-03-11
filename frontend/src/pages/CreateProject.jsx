import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateProject } from '../hooks/useProjects';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { 
  CubeIcon,
  PhotoIcon,
  XMarkIcon,
  LinkIcon,
  CodeBracketIcon
} from '@heroicons/react/24/outline';

const CreateProject = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    githubUrl: '',
    websiteUrl: '',
    isPublic: true
  });
  const [icon, setIcon] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  
  const iconInputRef = useRef();
  const coverInputRef = useRef();
  
  const createProjectMutation = useCreateProject();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleIconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIcon(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setIconPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('githubUrl', formData.githubUrl);
    submitData.append('websiteUrl', formData.websiteUrl);
    submitData.append('isPublic', formData.isPublic);
    
    if (icon) {
      submitData.append('icon', icon);
    }
    if (coverImage) {
      submitData.append('coverImage', coverImage);
    }

    try {
      const response = await createProjectMutation.mutateAsync(submitData);
      navigate(`/projects/${response.data.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Создать новый проект</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Icon and Cover Upload */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Иконка проекта
              </label>
              <div className="relative">
                {iconPreview ? (
                  <div className="relative w-32 h-32">
                    <img
                      src={iconPreview}
                      alt="Icon preview"
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIcon(null);
                        setIconPreview(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => iconInputRef.current.click()}
                    className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    <PhotoIcon className="h-8 w-8 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">Загрузить</span>
                  </button>
                )}
                <input
                  ref={iconInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleIconChange}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Обложка проекта
              </label>
              <div className="relative">
                {coverPreview ? (
                  <div className="relative w-32 h-32">
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCoverImage(null);
                        setCoverPreview(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => coverInputRef.current.click()}
                    className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    <PhotoIcon className="h-8 w-8 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">Загрузить</span>
                  </button>
                )}
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          <Input
            label="Название проекта"
            name="name"
            value={formData.name}
            onChange={handleChange}
            icon={CubeIcon}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Описание
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Опишите ваш проект..."
            />
          </div>

          <Input
            label="GitHub URL"
            name="githubUrl"
            value={formData.githubUrl}
            onChange={handleChange}
            icon={CodeBracketIcon}
            placeholder="https://github.com/username/project"
            type="url"
          />

          <Input
            label="Веб-сайт"
            name="websiteUrl"
            value={formData.websiteUrl}
            onChange={handleChange}
            icon={LinkIcon}
            placeholder="https://myproject.com"
            type="url"
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              name="isPublic"
              id="isPublic"
              checked={formData.isPublic}
              onChange={handleChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-900">
              Публичный проект (видны всем)
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/projects')}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              loading={createProjectMutation.isPending}
            >
              Создать проект
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateProject;