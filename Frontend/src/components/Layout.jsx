import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';

const Layout = ({ children }) => {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F7F9] text-[#111827] overflow-x-clip">
      <Navbar />
      <main className="flex-grow w-full pb-20 md:pb-0">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default Layout;
