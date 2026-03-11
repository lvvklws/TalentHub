import { useState } from 'react';
import { useReports, useProcessReport } from '../../hooks/useAdmin';
import ReportList from '../../components/admin/ReportList';
import ReportModal from '../../components/admin/ReportModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const Reports = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('pending');
  const [type, setType] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useReports(page, status, type);
  const processReportMutation = useProcessReport();

  const handleProcess = async (reportId, action, moderatorNote) => {
    await processReportMutation.mutateAsync({ reportId, action, moderatorNote });
    setShowModal(false);
    setSelectedReport(null);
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Жалобы</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex space-x-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="pending">Ожидают</option>
            <option value="approved">Одобренные</option>
            <option value="rejected">Отклоненные</option>
          </select>

          <select
            value={type || ''}
            onChange={(e) => setType(e.target.value || null)}
            className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Все типы</option>
            <option value="user">Пользователи</option>
            <option value="post">Посты</option>
            <option value="comment">Комментарии</option>
            <option value="project">Проекты</option>
            <option value="release">Релизы</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      <ReportList
        reports={data?.reports || []}
        onProcess={(report) => {
          setSelectedReport(report);
          setShowModal(true);
        }}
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

      {/* Report Modal */}
      {showModal && selectedReport && (
        <ReportModal
          report={selectedReport}
          onClose={() => {
            setShowModal(false);
            setSelectedReport(null);
          }}
          onSubmit={handleProcess}
        />
      )}
    </div>
  );
};

export default Reports;