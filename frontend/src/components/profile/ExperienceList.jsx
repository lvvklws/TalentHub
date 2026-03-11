import { useState } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  BriefcaseIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import ExperienceForm from './ExperienceForm';

const ExperienceList = ({ experiences = [], isOwner, onAdd, onEdit, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingExp, setEditingExp] = useState(null);

  const handleEdit = (exp) => {
    setEditingExp(exp);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingExp(null);
  };

  const handleFormSubmit = (data) => {
    if (editingExp) {
      onEdit(editingExp.id, data);
    } else {
      onAdd(data);
    }
    handleFormClose();
  };

  const formatDate = (date) => {
    if (!date) return 'настоящее время';
    return format(new Date(date), 'MMMM yyyy', { locale: ru });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Опыт работы</h2>
        {isOwner && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(true)}
            icon={<PlusIcon className="h-4 w-4 mr-2" />}
          >
            Добавить
          </Button>
        )}
      </div>

      {experiences.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {isOwner ? 'Добавьте свой опыт работы' : 'Опыт работы не указан'}
        </p>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <div key={exp.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
              <div className="flex justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <BriefcaseIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <h3 className="font-medium text-gray-900">{exp.position}</h3>
                  </div>
                  <p className="text-gray-700 mt-1">{exp.company}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(exp.startDate)} — {exp.current ? 'настоящее время' : formatDate(exp.endDate)}
                  </p>
                  {exp.description && (
                    <p className="text-sm text-gray-600 mt-2">{exp.description}</p>
                  )}
                </div>

                {isOwner && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(exp)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(exp.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Experience Form Modal */}
      {showForm && (
        <ExperienceForm
          experience={editingExp}
          onSubmit={handleFormSubmit}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default ExperienceList;