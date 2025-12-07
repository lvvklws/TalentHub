import React, { useState, useEffect } from 'react';
import axios from '../axios';
import { LayoutDashboard, Briefcase, Award, Plus, Loader2, X, AlertTriangle, Link, Calendar } from 'lucide-react';

// --- Вспомогательная функция для форматирования даты ---
const formatDate = (dateString) => {
  if (!dateString) return 'Не указана';
  // dateString может быть объектом Date или строкой, полученной из БД
  // Для корректного отображения даты в ru-RU формате:
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', { year: 'numeric', month: 'short', day: 'numeric' });
};

// --- Компонент модального окна для добавления проекта ---
const AddProjectModal = ({ isOpen, onClose, onProjectAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    link: '', // Используем 'link' в соответствии с вашим контроллером
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Валидация
    if (!formData.title.trim() || !formData.description.trim()) {
        setError('Название и описание проекта обязательны.');
        setIsLoading(false);
        return;
    }

    try {
      // Отправляем данные на маршрут POST /api/portfolio/project
      const response = await axios.post('/portfolio/project', formData);
      
      // Вызываем колбэк, чтобы обновить список проектов в Dashboard
      onProjectAdded(response.data);

      // Сброс формы и закрытие модального окна
      setFormData({ title: '', description: '', link: '' });
      onClose();

    } catch (err) {
      console.error("Add Project Error:", err);
      setError(err.response?.data?.message || 'Не удалось добавить проект. Ошибка сервера.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center backdrop-blur-sm animate-fade-in">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 relative">
        
        {/* Кнопка закрытия */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          disabled={isLoading}
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Добавить новый проект</h2>

        {/* Блок сообщения об ошибке */}
        {error && (
          <div className="flex items-center bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">
            <AlertTriangle size={18} className="mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Название */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название проекта*</label>
            <input
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Например: Система управления задачами"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
              required
              disabled={isLoading}
            />
          </div>
          
          {/* Ссылка на репозиторий/демо */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ссылка (GitHub/Демо)</label>
            <input
              name="link"
              type="url"
              value={formData.link}
              onChange={handleChange}
              placeholder="https://github.com/my-project"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
              disabled={isLoading}
            />
          </div>

          {/* Описание */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Описание проекта*</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Опишите технологии, вашу роль и результаты."
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 resize-none"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className={`w-full flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-lg transition duration-200 mt-6 ${
              isLoading 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
            }`}
            disabled={isLoading}
          >
            {isLoading && <Loader2 size={20} className="animate-spin" />}
            {isLoading ? 'Сохранение...' : 'Сохранить проект'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Компонент модального окна для добавления сертификата ---
const AddCertificateModal = ({ isOpen, onClose, onCertificateAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    issuer: '',
    date: new Date().toISOString().split('T')[0], // Дата по умолчанию в формате YYYY-MM-DD
    link: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Валидация
    if (!formData.title.trim() || !formData.issuer.trim() || !formData.date.trim()) {
        setError('Название, издатель и дата обязательны.');
        setIsLoading(false);
        return;
    }

    try {
      // Отправляем данные на маршрут POST /api/portfolio/certificate
      const response = await axios.post('/portfolio/certificate', formData);
      
      onCertificateAdded(response.data);

      setFormData({ title: '', issuer: '', date: new Date().toISOString().split('T')[0], link: '' });
      onClose();

    } catch (err) {
      console.error("Add Certificate Error:", err);
      setError(err.response?.data?.message || 'Не удалось добавить сертификат. Ошибка сервера.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center backdrop-blur-sm animate-fade-in">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 relative">
        
        {/* Кнопка закрытия */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          disabled={isLoading}
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Добавить новый сертификат</h2>

        {/* Блок сообщения об ошибке */}
        {error && (
          <div className="flex items-center bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">
            <AlertTriangle size={18} className="mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Название */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название сертификата*</label>
            <input
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Например: Frontend Development Bootcamp"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-150"
              required
              disabled={isLoading}
            />
          </div>
          
          {/* Издатель */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Организация/Издатель*</label>
            <input
              name="issuer"
              type="text"
              value={formData.issuer}
              onChange={handleChange}
              placeholder="Например: Coursera"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-150"
              required
              disabled={isLoading}
            />
          </div>

          {/* Дата получения */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Дата получения*</label>
            <div className="relative">
              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-150"
                required
                disabled={isLoading}
              />
              <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Ссылка */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ссылка на сертификат (опционально)</label>
            <input
              name="link"
              type="url"
              value={formData.link}
              onChange={handleChange}
              placeholder="https://cert.example.com/id"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-150"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className={`w-full flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-lg transition duration-200 mt-6 ${
              isLoading 
                ? 'bg-purple-400 cursor-not-allowed' 
                : 'bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg'
            }`}
            disabled={isLoading}
          >
            {isLoading && <Loader2 size={20} className="animate-spin" />}
            {isLoading ? 'Сохранение...' : 'Сохранить сертификат'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Компонент модального окна для добавления достижения ---
const AddAchievementModal = ({ isOpen, onClose, onAchievementAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Валидация
    if (!formData.title.trim() || !formData.description.trim() || !formData.date.trim()) {
        setError('Название, описание и дата обязательны.');
        setIsLoading(false);
        return;
    }

    try {
      // Отправляем данные на маршрут POST /api/portfolio/achievement
      const response = await axios.post('/portfolio/achievement', formData);
      
      onAchievementAdded(response.data);

      setFormData({ title: '', description: '', date: new Date().toISOString().split('T')[0] });
      onClose();

    } catch (err) {
      console.error("Add Achievement Error:", err);
      setError(err.response?.data?.message || 'Не удалось добавить достижение. Ошибка сервера.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center backdrop-blur-sm animate-fade-in">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 relative">
        
        {/* Кнопка закрытия */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          disabled={isLoading}
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-3">Добавить новое достижение</h2>

        {/* Блок сообщения об ошибке */}
        {error && (
          <div className="flex items-center bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">
            <AlertTriangle size={18} className="mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Название */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название достижения*</label>
            <input
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Например: Победитель хакатона 'FutureDev'"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-150"
              required
              disabled={isLoading}
            />
          </div>

          {/* Дата получения */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Дата получения*</label>
            <div className="relative">
              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-150"
                required
                disabled={isLoading}
              />
              <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          
          {/* Описание */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Описание достижения*</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Опишите, за что было получено достижение и его значимость."
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-150 resize-none"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className={`w-full flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-lg transition duration-200 mt-6 ${
              isLoading 
                ? 'bg-green-400 cursor-not-allowed' 
                : 'bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg'
            }`}
            disabled={isLoading}
          >
            {isLoading && <Loader2 size={20} className="animate-spin" />}
            {isLoading ? 'Сохранение...' : 'Сохранить достижение'}
          </button>
        </form>
      </div>
    </div>
  );
};


// --- Компонент для отображения списка проектов ---
const ProjectList = ({ projects, onAddProject }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-semibold text-slate-700">Мои проекты ({projects.length})</h2>
        <button
          onClick={onAddProject}
          className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition duration-150 shadow-md"
        >
          <Plus size={18} />
          Добавить проект
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center p-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <Briefcase size={40} className="text-gray-400 mx-auto mb-3" />
          <p className="text-lg font-medium text-slate-700">Проекты пока не добавлены.</p>
          <p className="text-sm text-slate-500 mt-1">Начните с добавления первого проекта.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="bg-white p-5 rounded-xl shadow-lg border border-gray-100">
              <h3 className="text-xl font-bold text-blue-700 mb-2">{project.title}</h3>
              <p className="text-slate-600 text-sm mb-3">{project.description}</p>
              
              {project.link && (
                <a 
                  href={project.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center text-sm text-indigo-500 hover:text-indigo-700 transition duration-150 mt-2"
                >
                  <Link size={14} className="mr-1 flex-shrink-0" />
                  Перейти по ссылке
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// --- Компонент для отображения списка сертификатов ---
const CertificateList = ({ certificates, onAddCertificate }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-semibold text-slate-700">Мои сертификаты ({certificates.length})</h2>
        <button
          onClick={onAddCertificate}
          className="flex items-center gap-1 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition duration-150 shadow-md"
        >
          <Plus size={18} />
          Добавить сертификат
        </button>
      </div>
      {certificates.length === 0 ? (
        <div className="text-center p-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <Award size={40} className="text-gray-400 mx-auto mb-3" />
          <p className="text-lg font-medium text-slate-700">Сертификаты пока не добавлены.</p>
          <p className="text-sm text-slate-500 mt-1">Подтвердите свои навыки.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div key={cert.id} className="bg-white p-5 rounded-xl shadow-lg border border-purple-100">
              <h3 className="text-xl font-bold text-purple-700 mb-2">{cert.title}</h3>
              <p className="text-slate-600 text-sm mb-2">Издатель: <span className="font-semibold">{cert.issuer}</span></p>
              <p className="text-slate-600 text-sm mb-3">Дата: <span className="font-semibold">{formatDate(cert.date)}</span></p>

              {cert.link && (
                <a 
                  href={cert.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center text-sm text-indigo-500 hover:text-indigo-700 transition duration-150 mt-2"
                >
                  <Link size={14} className="mr-1 flex-shrink-0" />
                  Просмотреть сертификат
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Компонент для отображения списка достижений ---
const AchievementList = ({ achievements, onAddAchievement }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-semibold text-slate-700">Мои достижения ({achievements.length})</h2>
        <button
          onClick={onAddAchievement}
          className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition duration-150 shadow-md"
        >
          <Plus size={18} />
          Добавить достижение
        </button>
      </div>
      {achievements.length === 0 ? (
        <div className="text-center p-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <Award size={40} className="text-gray-400 mx-auto mb-3" />
          <p className="text-lg font-medium text-slate-700">Достижения пока не добавлены.</p>
          <p className="text-sm text-slate-500 mt-1">Добавьте свои награды и успехи.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.map((achieve) => (
            <div key={achieve.id} className="bg-white p-5 rounded-xl shadow-lg border border-green-100">
              <h3 className="text-xl font-bold text-green-700 mb-2">{achieve.title}</h3>
              <p className="text-slate-600 text-sm mb-3">{achieve.description}</p>
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                <Calendar size={14} /> Получено: {formatDate(achieve.date)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// --- Основной компонент Dashboard ---
const Dashboard = () => {
  const userName = localStorage.getItem('fullName') || 'Студент';
  const studentId = localStorage.getItem('studentId');
  
  const [activeTab, setActiveTab] = useState('projects'); 
  const [portfolio, setPortfolio] = useState({ 
    projects: [], 
    certificates: [],
    achievements: [],
    description: '',
    publicLink: '',
    studentName: userName,
    email: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояния для модальных окон
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false); 
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [isAchieveModalOpen, setIsAchieveModalOpen] = useState(false);

  // Обработчик добавления проекта
  const handleProjectAdded = (newProject) => {
    setPortfolio(prev => ({
        ...prev,
        projects: [newProject, ...prev.projects].sort((a, b) => b.id - a.id) 
    }));
  };
  
  // Обработчик добавления сертификата
  const handleCertificateAdded = (newCert) => {
    setPortfolio(prev => ({
        ...prev,
        certificates: [newCert, ...prev.certificates].sort((a, b) => b.id - a.id)
    }));
  };
  
  // Обработчик добавления достижения
  const handleAchievementAdded = (newAchieve) => {
    setPortfolio(prev => ({
        ...prev,
        achievements: [newAchieve, ...prev.achievements].sort((a, b) => b.id - a.id)
    }));
  };


  useEffect(() => {
    if (!studentId) {
        setError("ID студента не найден. Пожалуйста, войдите снова.");
        setIsLoading(false);
        return;
    }
    
    const fetchPortfolio = async () => {
      try {
        // Используем ваш маршрут GET /api/portfolio/:id
        const response = await axios.get(`/portfolio/${studentId}`);
        
        // Обновляем состояние портфолио
        setPortfolio(prev => ({
            ...prev,
            ...response.data,
            // Убедимся, что все массивы инициализированы
            projects: response.data.projects || [],
            certificates: response.data.certificates || [],
            achievements: response.data.achievements || [],
        }));
        setError(null);

      } catch (err) {
        console.error("Failed to fetch portfolio:", err);
        if (err.response?.status === 401 || err.response?.status === 403) {
            setError('Сессия истекла или нет доступа. Пожалуйста, войдите снова.');
            localStorage.clear();
        } else {
            setError(err.response?.data?.message || 'Не удалось загрузить данные портфолио.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPortfolio();
  }, [studentId]);

  const TabButton = ({ tabName, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
        activeTab === tabName
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Loader2 className="animate-spin text-blue-500 mr-2" size={24} />
                <span className="text-slate-600">Загрузка данных портфолио...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 p-6 rounded-xl text-red-700 border border-red-400">
                <p className="font-bold mb-2">Ошибка при загрузке:</p>
                <p>{error}</p>
            </div>
        );
    }
      
    switch (activeTab) {
      case 'overview':
        return (
          <div className="p-6 bg-white rounded-xl shadow-md border border-gray-100 space-y-4">
            <h2 className="text-2xl font-bold text-slate-800 border-b pb-2">Обзор портфолио</h2>
            
            <div className="flex flex-wrap gap-4">
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 w-48 text-center">
                    <p className="text-3xl font-bold text-indigo-700">{portfolio.projects.length}</p>
                    <p className="text-sm text-indigo-600">Активных проектов</p>
                </div>
                 <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 w-48 text-center">
                    <p className="text-3xl font-bold text-purple-700">{portfolio.certificates.length}</p>
                    <p className="text-sm text-purple-600">Сертификатов</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200 w-48 text-center">
                    <p className="text-3xl font-bold text-green-700">{portfolio.achievements.length}</p>
                    <p className="text-sm text-green-600">Достижений</p>
                </div>
            </div>

            <div className="pt-4 border-t mt-4">
                <h3 className="text-lg font-semibold text-slate-700 mb-2">Общее описание</h3>
                <p className="text-slate-600 italic">
                    {portfolio.description || 'Нажмите, чтобы добавить описание вашего профессионального пути и навыков.'}
                </p>
            </div>
          </div>
        );
      case 'projects':
        const handleAddProjectClick = () => setIsProjectModalOpen(true);
        return (
          <ProjectList 
            projects={portfolio.projects} 
            onAddProject={handleAddProjectClick}
          />
        );
      case 'certificates':
        const handleAddCertClick = () => setIsCertModalOpen(true);
        return (
          <CertificateList 
            certificates={portfolio.certificates} 
            onAddCertificate={handleAddCertClick} 
          />
        );
      case 'achievements':
        const handleAddAchieveClick = () => setIsAchieveModalOpen(true);
        return (
          <AchievementList 
            achievements={portfolio.achievements} 
            onAddAchievement={handleAddAchieveClick} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-8">
      {/* Приветствие */}
      <header className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h1 className="text-3xl font-extrabold text-slate-800">
          Добро пожаловать, {userName}!
        </h1>
        <p className="text-slate-500 mt-1">
          Здесь вы можете управлять своим профессиональным портфолио.
        </p>
      </header>

      {/* Навигация по дашборду */}
      <div className="flex flex-wrap gap-3 p-3 bg-white rounded-xl shadow-sm border border-gray-100">
        <TabButton tabName="overview" icon={LayoutDashboard} label="Обзор" />
        <TabButton tabName="projects" icon={Briefcase} label="Проекты" />
        <TabButton tabName="certificates" icon={Award} label="Сертификаты" />
        <TabButton tabName="achievements" icon={Award} label="Достижения" />
      </div>

      {/* Контент активной вкладки */}
      <section>
        {renderContent()}
      </section>

      {/* Модальные окна */}
      <AddProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onProjectAdded={handleProjectAdded}
      />
      <AddCertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        onCertificateAdded={handleCertificateAdded}
      />
      <AddAchievementModal
        isOpen={isAchieveModalOpen}
        onClose={() => setIsAchieveModalOpen(false)}
        onAchievementAdded={handleAchievementAdded}
      />
    </div>
  );
};

export default Dashboard;