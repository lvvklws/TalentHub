import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCreatePost } from '../hooks/usePosts';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { 
  PhotoIcon, 
  XMarkIcon,
  DocumentIcon
} from '@heroicons/react/24/outline';

const CreatePost = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId, projectName } = location.state || {};
  
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const fileInputRef = useRef();
  
  const createPostMutation = useCreatePost();

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);

    selectedFiles.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews(prev => [...prev, { file, url: reader.result }]);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviews(prev => [...prev, { file, url: null, name: file.name }]);
      }
    });
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;

    const formData = new FormData();
    formData.append('content', content);
    formData.append('type', projectId ? 'project_update' : 'general');
    
    if (projectId) {
      formData.append('projectId', projectId);
    }
    
    files.forEach(file => {
      formData.append('attachments', file);
    });

    try {
      await createPostMutation.mutateAsync(formData);
      if (projectId) {
        navigate(`/projects/${projectId}`);
      } else {
        navigate('/feed');
      }
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {projectId ? `Новый пост о проекте ${projectName || ''}` : 'Создать пост'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start space-x-3">
            {user?.avatar ? (
              <img 
                src={`http://localhost:5000${user.avatar}`}
                alt={user.fullName}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 font-medium">
                  {user?.fullName?.charAt(0)}
                </span>
              </div>
            )}

            <div className="flex-1">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Что нового в проекте?"
                className="w-full border-0 focus:ring-0 resize-none text-gray-900 placeholder-gray-500 text-lg"
                rows="4"
                required
              />
            </div>
          </div>

          {/* File Previews */}
          {previews.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              {previews.map((preview, index) => (
                <div key={index} className="relative">
                  {preview.url ? (
                    <img
                      src={preview.url}
                      alt="Preview"
                      className="rounded-lg object-cover w-full h-32"
                    />
                  ) : (
                    <div className="flex items-center justify-center p-4 bg-gray-100 rounded-lg">
                      <DocumentIcon className="h-8 w-8 text-gray-500" />
                      <span className="ml-2 text-sm text-gray-700 truncate">
                        {preview.name}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                multiple
                accept="image/*,.pdf,.doc,.docx,.zip"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
              >
                <PhotoIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => projectId ? navigate(`/projects/${projectId}`) : navigate('/feed')}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                loading={createPostMutation.isPending}
                disabled={!content.trim() && files.length === 0}
              >
                Опубликовать
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreatePost;