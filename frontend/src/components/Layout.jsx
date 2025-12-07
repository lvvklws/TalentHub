import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative font-sans text-slate-800">
      {/* Декоративный фон сверху */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-50 via-indigo-50/30 to-transparent -z-10 pointer-events-none" />
      
      <Header />
      
      {/* Main занимает всё свободное пространство */}
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12 animate-fade-in">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default Layout;