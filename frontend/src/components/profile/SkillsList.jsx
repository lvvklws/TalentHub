import { useState, useEffect } from 'react';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useSkills, useSearchSkills } from '../../hooks/useSkills';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';

const SkillsList = ({ skills = [], isOwner, onAdd, onRemove }) => {
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [skillLevel, setSkillLevel] = useState(3);

  const { data: allSkills, isLoading: skillsLoading } = useSkills();
  const { data: searchResults, isLoading: searchLoading } = useSearchSkills(searchQuery);

  const levelNames = ['Новичок', 'Базовый', 'Средний', 'Продвинутый', 'Эксперт'];

  // Фильтруем уже добавленные навыки
  const availableSkills = searchQuery 
    ? (searchResults || [])
    : (allSkills || []).filter(
        skill => !skills.some(s => s.skill?.id === skill.id)
      );

  const handleAddSkill = () => {
    if (selectedSkill) {
      onAdd([{ skillId: selectedSkill.id, level: skillLevel }]);
      setSelectedSkill(null);
      setSearchQuery('');
      setShowForm(false);
    }
  };

  if (skillsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Навыки</h2>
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

      {skills.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {isOwner ? 'Добавьте свои навыки' : 'Навыки не указаны'}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skillItem) => (
            <div
              key={skillItem.skill?.id || skillItem.id}
              className="group relative inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm"
            >
              <span>{skillItem.skill?.name || skillItem.name}</span>
              {skillItem.level && (
                <span className="ml-1 text-xs text-blue-500">
                  · {levelNames[skillItem.level - 1] || levelNames[0]}
                </span>
              )}
              {isOwner && (
                <button
                  onClick={() => onRemove(skillItem.skill?.id || skillItem.id)}
                  className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                >
                  <XMarkIcon className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Skill Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Добавить навык</h3>
              <button
                onClick={() => {
                  setShowForm(false);
                  setSelectedSkill(null);
                  setSearchQuery('');
                }}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Поиск навыка
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Начните вводить название..."
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  autoFocus
                />
              </div>

              {searchLoading ? (
                <div className="flex justify-center py-4">
                  <LoadingSpinner size="sm" />
                </div>
              ) : (
                availableSkills.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Выберите навык
                    </label>
                    <select
                      value={selectedSkill?.id || ''}
                      onChange={(e) => {
                        const skill = availableSkills.find(s => s.id === parseInt(e.target.value));
                        setSelectedSkill(skill);
                      }}
                      className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Выберите навык</option>
                      {availableSkills.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name} {skill.category ? `(${skill.category})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              )}

              {selectedSkill && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Уровень владения
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    {levelNames.map((name, i) => (
                      <span 
                        key={i} 
                        className={skillLevel === i + 1 ? 'text-blue-600 font-medium' : ''}
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setShowForm(false);
                    setSelectedSkill(null);
                    setSearchQuery('');
                  }}
                >
                  Отмена
                </Button>
                <Button 
                  onClick={handleAddSkill} 
                  disabled={!selectedSkill}
                >
                  Добавить
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsList;