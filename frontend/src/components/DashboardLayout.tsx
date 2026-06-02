/**
 * Dashboard Layout — Wraps authenticated pages with Sidebar + Header
 */

import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <Header />
      <main className="ml-60 mt-14 p-6 animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
