import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home'; // Импортируем Home
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; // Будет создана позже

// Приватный роут: проверяет, авторизован ли пользователь
const PrivateRoute = ({ element: Element }) => {
  const isAuth = !!localStorage.getItem('token');
  return isAuth ? Element : <Navigate to="/login" />;
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Главная страница */}
        <Route index element={<Home />} /> 
        
        {/* Страницы авторизации */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        
        {/* Приватный маршрут */}
        <Route 
          path="dashboard" 
          element={<PrivateRoute element={<Dashboard />} />} 
        />

        {/* Заглушка для неизвестных маршрутов */}
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
};

export default App;