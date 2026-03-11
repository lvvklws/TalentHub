import { useState } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  ArrowDownTrayIcon, 
  TrashIcon,
  PlusIcon 
} from '@heroicons/react/24/outline';
import { useCreateRelease, useDeleteRelease, useDownloadRelease } from '../../hooks/useReleases';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import CreateReleaseModal from './CreateReleaseModal';

const ReleaseList = ({ projectId, releases, isLoading, isOwner, onReleaseCreated }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const createReleaseMutation = useCreateRelease(projectId);
  const deleteReleaseMutation = useDeleteRelease(projectId);
  const downloadReleaseMutation = useDownloadRelease();

  const handleDownload = async (release) => {
    try {
      const response = await downloadReleaseMutation.mutateAsync(release.id);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${release.project?.name || 'release'}-${release.version}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const handleDelete = async (releaseId) => {
    if (window.confirm('Удалить этот релиз?')) {
      await deleteReleaseMutation.mutateAsync(releaseId);
      if (onReleaseCreated) onReleaseCreated();
    }
  };

  const handleCreateSuccess = async (formData) => {
    await createReleaseMutation.mutateAsync(formData);
    setShowCreateModal(false);
    if (onReleaseCreated) onReleaseCreated();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Релизы</h3>
        {isOwner && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCreateModal(true)}
            icon={<PlusIcon className="h-4 w-4 mr-2" />}
          >
            Добавить релиз
          </Button>
        )}
      </div>

      {releases.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {isOwner ? 'Добавьте первый релиз проекта' : 'Релизов пока нет'}
        </p>
      ) : (
        <div className="space-y-4">
          {releases.map((release) => (
            <div
              key={release.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">
                    {release.title} 
                    <span className="ml-2 text-sm text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      {release.version}
                    </span>
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {format(new Date(release.createdAt), 'dd MMMM yyyy', { locale: ru })} • 
                    {release.downloadCount || 0} скачиваний
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDownload(release)}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Скачать"
                  >
                    <ArrowDownTrayIcon className="h-5 w-5" />
                  </button>
                  
                  {isOwner && (
                    <button
                      onClick={() => handleDelete(release.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Удалить"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>

              {release.description && (
                <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                  {release.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Release Modal */}
      {showCreateModal && (
        <CreateReleaseModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateSuccess}
        />
      )}
    </div>
  );
};

export default ReleaseList;