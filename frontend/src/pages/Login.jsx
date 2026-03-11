import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { EnvelopeIcon, LockClosedIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockError, setBlockError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setBlockError(null);
    
    try {
      await login(email, password);
      navigate('/feed');
    } catch (error) {
      console.error('Login error:', error);
      
      // Проверяем, не заблокирован ли пользователь
      if (error.response?.status === 403) {
        const blockData = error.response?.data;
        setBlockError({
          message: blockData?.message || 'Ваш аккаунт заблокирован',
          reason: blockData?.reason,
          until: blockData?.blockedUntil
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'навсегда';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">TalentHub</h2>
          <p className="mt-2 text-gray-600">Войдите в свой аккаунт</p>
        </div>

        {/* Блок с ошибкой блокировки */}
        {blockError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">
                  {blockError.message}
                </h3>
                {blockError.reason && (
                  <p className="text-sm text-red-700 mt-1">
                    <span className="font-medium">Причина:</span> {blockError.reason}
                  </p>
                )}
                {blockError.until && (
                  <p className="text-sm text-red-700 mt-1">
                    <span className="font-medium">До:</span> {formatDate(blockError.until)}
                  </p>
                )}
                <p className="text-xs text-red-600 mt-2">
                  Если вы считаете, что это ошибка, свяжитесь с администрацией
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={EnvelopeIcon}
            required
            placeholder="your@email.com"
            disabled={loading}
          />

          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={LockClosedIcon}
            required
            placeholder="••••••••"
            disabled={loading}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full"
          >
            Войти
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Нет аккаунта?{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
            Зарегистрироваться
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;