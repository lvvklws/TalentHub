import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Code, Briefcase, Zap, UserPlus, ClipboardList, Share2, TrendingUp } from 'lucide-react';

// --- ИМПОРТ ФИДА ---
// Предполагается, что этот компонент был создан ранее
import ProjectsFeed from './ProjectsFeed'; 


// --- ЗАГЛУШКА ДЛЯ ХУКА АУТЕНТИФИКАЦИИ ---
// В реальном приложении это будет ваш useAuth() или useContext(AuthContext)
const useAuth = () => {
    // Временно получаем статус авторизации из localStorage для примера.
    // В продакшене используйте централизованное состояние.
    const token = !!localStorage.getItem('token');
    return { 
        isAuthenticated: !!token, 
        // Если нужно, можно добавить данные пользователя
        user: { fullName: "Авторизованный пользователь" } 
    };
};
// ------------------------------------------

// Компонент-карточка, остается без изменений
const FeatureCard = ({ icon: Icon, title, description, color }) => (
<div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-1 border border-gray-100">
<div className={`p-3 w-12 h-12 rounded-full ${color} text-white mb-4 flex items-center justify-center shadow-md`}>
<Icon size={24} />
</div>
<h3 className="text-xl font-semibold text-slate-800 mb-2">{title}</h3>
<p className="text-slate-600 text-sm">{description}</p>
</div>
);

// Компонент, отображаемый для НЕавторизованных пользователей (Ваша оригинальная страница)
const MarketingContent = () => (
    <div className="space-y-20">
        {/* 1. HERO SECTION */}
<section className="text-center py-16 md:py-24">
<div className="max-w-4xl mx-auto">
<h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700 animate-pulse-slow">
Ваше цифровое портфолио начинается здесь
</h1>
<p className="text-xl md:text-2xl text-slate-600 mb-8 max-w-3xl mx-auto">
Систематизируйте свои достижения, проекты и сертификаты. TalentHub — ключ к вашему профессиональному будущему.
</p>

<div className="flex justify-center space-x-4">
<Link 
to="/register" 
className="px-8 py-3 bg-indigo-600 text-white text-lg font-medium rounded-full shadow-lg hover:bg-indigo-700 transition duration-300 transform hover:scale-105"
>
Начать бесплатно
</Link>
<Link 
to="/login" 
className="px-8 py-3 bg-white text-indigo-600 text-lg font-medium border border-indigo-600 rounded-full shadow-lg hover:bg-indigo-50 transition duration-300 transform hover:scale-105"
>
Уже с нами? Войти
</Link>
</div>
</div>
</section>

        {/* 2. FEATURES SECTION */}
<section className="container mx-auto px-4">
<h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-slate-800">Почему TalentHub?</h2>
<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
<FeatureCard 
icon={Award}
title="Централизованный учет"
description="Соберите все дипломы, сертификаты и награды в одном надежном месте. Ничего не потеряется."
color="bg-blue-500"
/>
<FeatureCard 
icon={Code}
title="Демонстрация проектов"
description="Добавляйте подробное описание своих курсовых, дипломных работ и личных проектов с медиафайлами."
color="bg-indigo-500"
/>
<FeatureCard 
icon={Briefcase}
title="Готовность к карьере"
description="Создайте публичную ссылку на портфолио для быстрого доступа потенциальных работодателей."
color="bg-purple-500"
/>
</div>
</section>
        
        {/* 3. HOW IT WORKS SECTION (Оставлен без изменений для краткости) */}
        <section className="bg-slate-100 py-16">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-slate-800">Как это работает?</h2>
                <div className="max-w-5xl mx-auto relative">
                    <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-blue-300 opacity-50 transform -translate-y-1/2"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {/* Шаги 1, 2, 3 */}
                        <div className="text-center p-6 bg-white rounded-xl shadow-md border border-blue-200 relative z-10">
                            <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold border-4 border-white">1</div>
                            <h3 className="text-xl font-semibold mb-2 flex items-center justify-center gap-2 text-blue-700"><UserPlus size={20} /> Зарегистрируйтесь</h3>
                            <p className="text-slate-600 text-sm">Создайте аккаунт, используя свой учебный email, чтобы начать работу.</p>
                        </div>
                        <div className="text-center p-6 bg-white rounded-xl shadow-md border border-indigo-200 relative z-10">
                            <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold border-4 border-white">2</div>
                            <h3 className="text-xl font-semibold mb-2 flex items-center justify-center gap-2 text-indigo-700"><ClipboardList size={20} /> Заполните портфолио</h3>
                            <p className="text-slate-600 text-sm">Добавьте свои достижения, проекты и профессиональный опыт в личном кабинете.</p>
                        </div>
                        <div className="text-center p-6 bg-white rounded-xl shadow-md border border-purple-200 relative z-10">
                            <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold border-4 border-white">3</div>
                            <h3 className="text-xl font-semibold mb-2 flex items-center justify-center gap-2 text-purple-700"><Share2 size={20} /> Поделитесь ссылкой</h3>
                            <p className="text-slate-600 text-sm">Получите уникальную публичную ссылку и включите ее в свое резюме.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>


        {/* 4. CALL TO ACTION FOOTER */}
<section className="bg-gradient-to-r from-blue-600 to-indigo-700 p-12 rounded-xl shadow-2xl mx-auto max-w-6xl">
<div className="flex flex-col md:flex-row justify-between items-center text-white">
<div className="text-center md:text-left mb-6 md:mb-0">
<h2 className="text-3xl font-bold mb-2">Начните свой путь к успеху!</h2>
<p className="text-indigo-200">Создание профессионального портфолио займет всего несколько минут.</p>
</div>
<Link 
to="/register" 
className="px-8 py-3 bg-white text-indigo-700 font-bold rounded-full shadow-lg hover:bg-gray-100 transition duration-300 flex items-center gap-2"
>
<TrendingUp size={20} />
Присоединиться
</Link>
</div>
</section>
    </div>
);


const Home = () => {
    // Получаем состояние авторизации
    const { isAuthenticated } = useAuth(); 

    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Условный рендеринг */}
            {isAuthenticated ? (
                <ProjectsFeed /> // Отображаем ленту проектов для авторизованных
            ) : (
                <MarketingContent /> // Отображаем промо-страницу для неавторизованных
            )}
        </div>
    );
};

export default Home;