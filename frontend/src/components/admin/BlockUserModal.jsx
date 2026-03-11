import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import Input from '../ui/Input';

const BlockUserModal = ({ user, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(user.id, reason, duration ? parseInt(duration) : null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Блокировка пользователя
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <p className="text-sm text-gray-600">
            Вы собираетесь заблокировать пользователя <strong>{user.fullName}</strong> (@{user.username})
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Причина блокировки
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows="3"
              className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Укажите причину блокировки..."
              required
            />
          </div>

          <Input
            label="Длительность (дней)"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Оставьте пустым для永久ной блокировки"
            min="1"
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="danger" loading={loading}>
              Заблокировать
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BlockUserModal;