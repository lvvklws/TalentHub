import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject, useUpdateProject } from '../hooks/useProjects';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { 
  CubeIcon,
  PhotoIcon,
  XMarkIcon,
  LinkIcon,
  CodeBracketIcon
} from '@heroicons/react/24/outline';
import axiosInstance from '../api/axios';
import toast from 'react-hot-toast';

const EditProject = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [project, setProject] = useState(null);
  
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
  const [removeIcon, setRemoveIcon] = useState(false);
  const [removeCover, setRemoveCover] = useState(false);
  
  const iconInputRef = useRef();
  const coverInputRef = useRef();
  
  const updateProjectMutation = useUpdateProject();

  // Загружаем данные проекта
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await axiosInstance.get(`/projects/${projectId}`);
        const projectData = response.data.data || response.data;
        
        // Проверяем, является ли пользователь владельцем
        if (projectData.userId !== user?.id) {
          toast.error('У вас нет прав для редактирования этого проекта');
          navigate(`/projects/${projectId}`);
          return;
        }
        
        setProject(projectData);
        setFormData({
          name: projectData.name || '',
          description: projectData.description || '',
          githubUrl: projectData.githubUrl || '',
          websiteUrl: projectData.websiteUrl || '',
          isPublic: projectData.isPublic !== false
        });
        
        if (projectData.icon) {
          setIconPreview(`http://localhost:5000${projectData.icon}`);
        }
        
        if (projectData.coverImage) {
          setCoverPreview(`http://localhost:5000${projectData.coverImage}`);
        }
      } catch (error) {
        console.error('Error fetching project:', error);
        toast.error('Ошибка загрузки проекта');
        navigate('/projects');
      } finally {
        setLoading(false);
      }
    };

    if (projectId && user) {
      fetchProject();
    }
  }, [projectId, user, navigate]);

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
      setRemoveIcon(false);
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
      setRemoveCover(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveIcon = () => {
    setIcon(null);
    setIconPreview(null);
    setRemoveIcon(true);
  };

  const handleRemoveCover = () => {
    setCoverImage(null);
    setCoverPreview(null);
    setRemoveCover(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('githubUrl', formData.githubUrl);
    submitData.append('websiteUrl', formData.websiteUrl);
    submitData.append('isPublic', formData.isPublic);
    
    // Добавляем флаги удаления
    if (removeIcon) {
      submitData.append('removeIcon', 'true');
    }
    
    if (removeCover) {
      submitData.append('removeCover', 'true');
    }
    
    // Добавляем новые файлы
    if (icon) {
      submitData.append('icon', icon);
    }
    
    if (coverImage) {
      submitData.append('coverImage', coverImage);
    }

    try {
      await updateProjectMutation.mutateAsync({ 
        projectId, 
        data: submitData 
      });
      navigate(`/projects/${projectId}`);
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Редактировать проект: {project?.name}
        </h1>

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
                      onClick={handleRemoveIcon}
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
                      onClick={handleRemoveCover}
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
              onClick={() => navigate(`/projects/${projectId}`)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              loading={saving}
            >
              Сохранить изменения
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditProject;