import { motion, useReducedMotion } from 'motion/react';
import { Outlet, useLocation } from 'react-router';
import AnnouncementPopup from '../feedback/AnnouncementPopup';
import Footer from './Footer';
import Navbar from './Navbar';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  return (
    <div className="relative flex min-h-screen flex-col bg-main text-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <motion.div
          key={pathname}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <AnnouncementPopup />
    </div>
  );
}
