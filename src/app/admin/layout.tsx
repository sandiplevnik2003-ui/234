'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingBag, ClipboardList, Store, Settings, Wrench } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const menuItems = [
    {
      name: 'Nadzorna plošča',
      path: '/admin',
      icon: <LayoutDashboard size={18} />
    },
    {
      name: 'Izdelki',
      path: '/admin/products',
      icon: <ShoppingBag size={18} />
    },
    {
      name: 'Naročila',
      path: '/admin/orders',
      icon: <ClipboardList size={18} />
    }
  ];

  return (
    <div className="admin-container">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div>
          <Link href="/" className="admin-logo">
            <Wrench size={22} style={{ color: 'var(--primary)' }} />
            <span>VoltAdmin</span>
          </Link>
          
          <nav className="admin-menu">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`admin-menu-link ${isActive ? 'active' : ''}`}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ marginTop: 'auto', borderTop: '1px solid #1F2937', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Link href="/" className="admin-menu-link">
            <Store size={18} />
            Nazaj v trgovino
          </Link>
          <a href="#" className="admin-menu-link">
            <Settings size={18} />
            Nastavitve
          </a>
        </div>
      </aside>

      {/* CONTENT AREA */}
      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
