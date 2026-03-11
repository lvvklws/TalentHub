import { useState } from 'react';
import { useUsers, useBlockUser, useUnblockUser, useChangeUserRole } from '../../hooks/useAdmin';
import UserTable from '../../components/admin/UserTable';
import BlockUserModal from '../../components/admin/BlockUserModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Input from '../../components/ui/Input';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const Users = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [blockedFilter, setBlockedFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showBlockModal, setShowBlockModal] = useState(false);

  const { data, isLoading } = useUsers(page, { search, role: roleFilter, isBlocked: blockedFilter });
  const blockUserMutation = useBlockUser();
  const unblockUserMutation = useUnblockUser();
  const changeRoleMutation = useChangeUserRole();

  const handleBlock = async (userId, reason, duration) => {
    await blockUserMutation.mutateAsync({ userId, data: { reason, duration } });
    setShowBlockModal(false);
    setSelectedUser(null);
  };

  const handleUnblock = async (userId) => {
    if (window.confirm('Разблокировать пользователя?')) {
      await unblockUserMutation.mutateAsync(userId);
    }
  };

  const handleChangeRole = async (userId, role) => {
    if (window.confirm(`Изменить роль пользователя на ${role}?`)) {
      await changeRoleMutation.mutateAsync({ userId, role });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Управление пользователями</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={MagnifyingGlassIcon}
          />
          
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Все роли</option>
            <option value="user">Пользователь</option>
            <option value="moderator">Модератор</option>
            <option value="admin">Админ</option>
          </select>

          <select
            value={blockedFilter}
            onChange={(e) => setBlockedFilter(e.target.value)}
            className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Все</option>
            <option value="false">Активные</option>
            <option value="true">Заблокированные</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <UserTable
        users={data?.users || []}
        onBlock={(user) => {
          setSelectedUser(user);
          setShowBlockModal(true);
        }}
        onUnblock={handleUnblock}
        onChangeRole={handleChangeRole}
      />

      {/* Pagination */}
      {data?.pagination && data.pagination.pages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`px-3 py-1 rounded-md ${
                page === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Block Modal */}
      {showBlockModal && selectedUser && (
        <BlockUserModal
          user={selectedUser}
          onClose={() => {
            setShowBlockModal(false);
            setSelectedUser(null);
          }}
          onSubmit={handleBlock}
        />
      )}
    </div>
  );
};

export default Users;