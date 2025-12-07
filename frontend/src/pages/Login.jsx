import React, { useState } from 'react';
import axios from '../axios';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Состояние для загрузки

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Сбрасываем ошибку при изменении формы
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('/auth/login', formData);
      
      // Получаем токен и данные из ответа
      const { token, studentId, fullName } = response.data;

      // Сохраняем в localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('studentId', studentId);
      localStorage.setItem('fullName', fullName);

      // Перенаправляем в личный кабинет с полной перезагрузкой
      // Это нужно, чтобы обновился Header (появилась кнопка "Выйти")
      window.location.href = '/dashboard'; 
      
    } catch (err) {
      console.error("Login Error:", err);
      // Показываем ошибку от сервера или общую
      setError(err.response?.data?.message || 'Неверный логин или пароль. Попробуйте снова.');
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
        <div className="flex justify-center mb-6 text-indigo-600">
          <LogIn size={48} className="text-indigo-600" />
        </div>
        <h2 className="text-3xl font-extrabold text-center mb-6 text-slate-800">Вход в TalentHub</h2>

        {/* Блок сообщения об ошибке */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium animate-fade-in">
            {error}
          </div>
        )}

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
          {isLoading ? 'Вход...' : 'Войти в систему'}
        </button>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600">Нет аккаунта? </span>
          <Link to="/register" className="text-blue-600 hover:text-blue-700 hover:underline font-semibold transition">
            Зарегистрироваться
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;