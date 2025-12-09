import React, { useState, useEffect } from 'react';
import ProjectCard from '../components/ProjectCard';
import { Code, Zap } from 'lucide-react';

const ProjectsFeed = () => {
const [projects, setProjects] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
// Можно добавить состояние для пагинации (currentPage, totalPages)

useEffect(() => {
const fetchFeed = async () => {
// Предполагается, что baseApiUrl и функция для получения токена доступны
const token = localStorage.getItem('token');

if (!token) {
setError("Требуется авторизация.");
setLoading(false);
return;
}

try {
    const response = await fetch('/api/portfolio/feed?page=1', {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    // --- КЛЮЧЕВОЙ МОМЕНТ: Обработка ошибок HTTP (например, 401, 403, 500) ---
    if (response.status === 401) {
        // Если аутентификация не удалась, очищаем токен и перенаправляем на вход.
        localStorage.removeItem('token'); 
        setError("Сессия истекла или требуется повторный вход.");
        // Здесь можно добавить: navigate('/login');
        return; 
    }
    
    if (!response.ok) {
        // Если это другая ошибка (403, 500), читаем текст для сообщения об ошибке
        const errorData = await response.json();
        throw new Error(`Ошибка загрузки проектов: ${errorData.message || response.statusText}`);
    }
    // ------------------------------------------------------------------------

    // Если response.ok == true (и не 401, т.к. 401 обработан выше), парсим JSON.
    const data = await response.json();
    setProjects(data);

} catch (e) {
console.error("Ошибка при получении фида:", e);
setError(e.message);
} finally {
setLoading(false);
}
};

fetchFeed();
}, []); // Пустой массив зависимостей для выполнения при монтировании

if (loading) {
return (
<div className="text-center py-10 text-lg text-slate-600">
<Zap size={24} className="animate-spin inline-block mr-2 text-indigo-500" /> Загрузка ленты...
</div>
);
}

if (error) {
return (
<div className="text-center py-10 text-lg text-red-500 border border-red-200 p-4 rounded-lg max-w-md mx-auto">
Ошибка: {error}
</div>
);
}

return (
<div className="container mx-auto px-4 py-12">
<h1 className="text-4xl font-extrabold text-slate-800 mb-10 border-b pb-4 flex items-center">
<Code size={36} className="text-indigo-600 mr-3" />
Лента проектов студентов
</h1>

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
{projects.length > 0 ? (
projects.map(project => (
<ProjectCard key={project.id} project={project} />
))
) : (
<p className="text-center text-lg text-slate-500 col-span-full">
Пока нет проектов для отображения.
</p>
)}
</div>

{/* Здесь будет логика для кнопки "Загрузить ещё" или бесконечной прокрутки */}
</div>
);
};

export default ProjectsFeed;