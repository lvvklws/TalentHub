import { createContext, useState, useContext, useEffect } from 'react';
import { login as apiLogin, register as apiRegister } from '../api/auth';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        console.log('Loaded user from localStorage:', parsedUser); // Добавь логирование
        setUser(parsedUser);
      } catch (e) {
        console.error('Failed to parse user data:', e);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
  try {
    const response = await apiLogin(email, password);
    console.log('Login response full:', response.data);
    
    const { token, userId, fullName, username, avatar, role } = response.data;
    
    const userData = { 
      id: userId, 
      fullName, 
      username, 
      avatar, 
      role: role || 'user'
    };
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    toast.success('Вход выполнен успешно');
    return response;
  } catch (error) {
    // Если аккаунт заблокирован, пробрасываем ошибку дальше
    if (error.response?.status === 403) {
      throw error; // Пробрасываем для обработки в Login
    }
    
    // Для других ошибок показываем toast
    toast.error(error.response?.data?.message || 'Ошибка входа');
    throw error;
  }
};

  const register = async (userData) => {
    try {
      const response = await apiRegister(userData);
      toast.success('Регистрация успешна! Теперь можете войти');
      return response;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка регистрации');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Выход выполнен');
  };

  const updateUser = (updatedData) => {
    const newUserData = { ...user, ...updatedData };
    localStorage.setItem('user', JSON.stringify(newUserData));
    setUser(newUserData);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      updateUser,
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};