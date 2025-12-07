import React from 'react';
import { GraduationCap, Github, Mail, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Колонка 1: О проекте */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 text-white mb-4">
              <GraduationCap className="text-blue-500" size={24} />
              <span className="text-lg font-bold">TalentHub</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Платформа для студентов, позволяющая структурировать достижения, проекты и сертификаты в единое профессиональное портфолио.
            </p>
          </div>

          {/* Колонка 2: Навигация */}
          <div>
            <h3 className="text-white font-semibold mb-4">Платформа</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-blue-400 transition">Главная</Link></li>
              <li><Link to="/dashboard" className="hover:text-blue-400 transition">Личный кабинет</Link></li>
              <li><Link to="/register" className="hover:text-blue-400 transition">Создать аккаунт</Link></li>
            </ul>
          </div>

          {/* Колонка 3: Возможности */}
          <div>
            <h3 className="text-white font-semibold mb-4">Возможности</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Учет проектов
              </li>
              <li className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> Хранение дипломов
              </li>
              <li className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span> Публичный профиль
              </li>
            </ul>
          </div>

          {/* Колонка 4: Контакты (Фейковые для примера) */}
          <div>
            <h3 className="text-white font-semibold mb-4">Контакты</h3>
            <div className="space-y-3 text-sm">
              <a href="#" className="flex items-center gap-2 hover:text-white transition">
                <Mail size={16} /> support@talenthub.ru
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-white transition">
                <Github size={16} /> github.com/student
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-white transition">
                <Globe size={16} /> www.talenthub.ru
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} TalentHub. Все права защищены.</p>
          <p className="mt-2 md:mt-0">Курсовая работа | Разработано с React & Tailwind</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;