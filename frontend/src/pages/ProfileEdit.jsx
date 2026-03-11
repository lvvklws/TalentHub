import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUpdateProfile, useUploadAvatar } from '../hooks/useProfile';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { 
  UserIcon, 
  EnvelopeIcon, 
  MapPinIcon, 
  LinkIcon,
  CameraIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import axiosInstance from '../api/axios';

const ProfileEdit = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef();
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  
  const updateProfileMutation = useUpdateProfile();
  const uploadAvatarMutation = useUploadAvatar();

  const [formData, setFormData] = useState({
    fullName: '',
    bio: '',
    location: '',
    website: '',
    github: '',
    linkedin: ''
  });

  // Загружаем профиль при монтировании
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get(`/users/profile/${user.username}`);
        const profileData = response.data.data || response.data;
        setProfile(profileData);
        setFormData({
          fullName: profileData.fullName || '',
          bio: profileData.bio || '',
          location: profileData.location || '',
          website: profileData.website || '',
          github: profileData.github || '',
          linkedin: profileData.linkedin || ''
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.username) {
      fetchProfile();
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);

      const formData = new FormData();
      formData.append('avatar', file);
      uploadAvatarMutation.mutate(formData, {
        onSuccess: (data) => {
          updateUser({ avatar: data.data.avatar });
        }
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfileMutation.mutateAsync(formData);
    navigate(`/profile/${user.username}`);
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
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Редактировать профиль</h1>

        {/* Avatar Section */}
        <div className="mb-6 flex items-center space-x-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full overflow-hidden bg-blue-100">
              {avatarPreview || profile?.avatar ? (
                <img
                  src={avatarPreview || `http://localhost:5000${profile?.avatar}`}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <UserIcon className="h-12 w-12 text-blue-600" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
            >
              <CameraIcon className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 mb-1">
              Рекомендуемый размер: 400x400px
            </p>
            <p className="text-sm text-gray-500">
              Максимальный размер: 5MB
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Полное имя"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            icon={UserIcon}
            required
          />

          <Input
            label="Email"
            type="email"
            value={profile?.email || ''}
            disabled
            icon={EnvelopeIcon}
            helperText="Email нельзя изменить"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              О себе
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Расскажите о себе..."
            />
          </div>

          <Input
            label="Местоположение"
            name="location"
            value={formData.location}
            onChange={handleChange}
            icon={MapPinIcon}
            placeholder="Город, страна"
          />

          <Input
            label="Веб-сайт"
            name="website"
            value={formData.website}
            onChange={handleChange}
            icon={LinkIcon}
            placeholder="https://example.com"
            type="url"
          />

          <Input
            label="GitHub"
            name="github"
            value={formData.github}
            onChange={handleChange}
            icon={LinkIcon}
            placeholder="username"
          />

          <Input
            label="LinkedIn"
            name="linkedin"
            value={formData.linkedin}
            onChange={handleChange}
            icon={LinkIcon}
            placeholder="username"
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/profile/${user.username}`)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              loading={updateProfileMutation.isPending}
            >
              Сохранить
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ProfileEdit;