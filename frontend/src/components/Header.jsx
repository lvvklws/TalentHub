import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, LogOut, User, LayoutDashboard, LogIn } from 'lucide-react';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuth = !!localStorage.getItem('token');
  
  // Получаем имя пользователя для отображения (если есть)
  const userName = localStorage.getItem('fullName') || 'Студент';

  const handleLogout = () => {
    if (window.confirm('Вы действительно хотите выйти?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  // Функция для стилизации активных ссылок
  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center gap-2 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-blue-600 bg-blue-50 px-3 py-2 rounded-lg' : 'text-slate-600 hover:text-blue-600 px-3 py-2'
    }`;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4 h-16 flex justify-between items-center">
        
        {/* Логотип */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-2 rounded-lg shadow-md group-hover:shadow-lg transition-all duration-300">
            <GraduationCap size={24} />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            TalentHub
          </span>
        </Link>

        {/* Навигация */}
        <nav className="flex items-center gap-1 md:gap-4">
          {isAuth ? (
            <>
              <Link to="/dashboard" className={getLinkClass('/dashboard')}>
                <LayoutDashboard size={18} />
                <span className="hidden md:inline">Кабинет</span>
              </Link>
              
              <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>

              <div className="flex items-center gap-3 pl-2">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-semibold text-slate-700 leading-none">{userName}</span>
                  <span className="text-xs text-slate-500">Студент</span>
                </div>
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center border border-blue-200">
                    <User size={18} />
                </div>
                <button 
                  onClick={handleLogout} 
                  title="Выйти"
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={getLinkClass('/login')}>
                Вход
              </Link>
              <Link 
                to="/register" 
                className="ml-2 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <User size={16} />
                <span>Регистрация</span>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;