import React, { useState } from 'react';
import axios from '../axios'; // Импортируем настроенный axios
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Loader2 } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(''); // Состояние для сообщения об успехе
  const [isLoading, setIsLoading] = useState(false); // Состояние для загрузки

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Сбрасываем сообщения при изменении формы
    setError('');
    setSuccessMessage(''); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      // Отправляем данные на бэкенд
      await axios.post('/auth/register', formData);
      
      // Если всё ок, показываем сообщение об успехе и перенаправляем через 2 секунды
      setSuccessMessage('Регистрация успешна! Перенаправление на страницу входа...');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000); // Задержка для чтения сообщения

    } catch (err) {
      console.error("Register Error:", err);
      // Показываем ошибку от сервера или общую
      setError(err.response?.data?.message || 'Ошибка при регистрации. Проверьте данные.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <form 
        onSubmit={handleSubmit} 
        className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-100/70"
      >
        <div className="flex justify-center mb-6 text-blue-600">
          <UserPlus size={48} className="text-indigo-600" />
        </div>
        <h2 className="text-3xl font-extrabold text-center mb-6 text-slate-800">Создать аккаунт</h2>

        {/* Блок сообщения об ошибке */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium animate-fade-in">
            {error}
          </div>
        )}

        {/* Блок сообщения об успехе */}
        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium animate-fade-in">
            {successMessage}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-2">ФИО</label>
          <input
            name="fullName"
            type="text"
            placeholder="Иванов Иван Иванович"
            value={formData.fullName}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
            required
            disabled={isLoading}
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-2">Email</label>
          <input
            name="email"
            type="email"
            placeholder="student@example.com"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
            required
            disabled={isLoading}
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-medium mb-2">Пароль</label>
          <input
            name="password"
            type="password"
            placeholder="********"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          className={`w-full flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-lg transition duration-200 ${
            isLoading 
              ? 'bg-blue-400 cursor-not-allowed' 
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
          }`}
          disabled={isLoading}
        >
          {isLoading && <Loader2 size={20} className="animate-spin" />}
          {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600">Уже есть аккаунт? </span>
          <Link to="/login" className="text-blue-600 hover:text-blue-700 hover:underline font-semibold transition">
            Войти
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Register;