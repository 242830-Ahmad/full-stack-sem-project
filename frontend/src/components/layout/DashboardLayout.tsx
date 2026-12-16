import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Package,
  PlusCircle,
  Heart,
  Send,
  Inbox,
  MessageSquare,
  Star,
  ShieldCheck,
  Users,
  Flag,
  BarChart3,
  CheckSquare,
} from 'lucide-react';

interface DashboardLayoutProps {
  mode: 'user' | 'admin';
  children: React.ReactNode;
}

const USER_LINKS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
  { to: '/dashboard/listings', label: 'My Listings', icon: Package, end: true },
  { to: '/dashboard/listings/new', label: 'Create Listing', icon: PlusCircle },
  { to: '/dashboard/wishlist', label: 'My Wishlist', icon: Heart },
  { to: '/dashboard/offers/sent', label: 'My Offers', icon: Send },
  { to: '/dashboard/offers/received', label: 'Received Offers', icon: Inbox },
  { to: '/dashboard/messages', label: 'My Messages', icon: MessageSquare },
  { to: '/dashboard/reviews', label: 'Seller Reviews', icon: Star },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck, end: true },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/products', label: 'Product Management', icon: Package },
  { to: '/admin/moderation', label: 'Listing Moderation', icon: CheckSquare },
  { to: '/admin/reports', label: 'Reports Management', icon: Flag },
  { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  mode,
  children,
}) => {
  const links = mode === 'admin' ? ADMIN_LINKS : USER_LINKS;

  return (
    <div className="container dashboard-shell">
      <aside className="card dashboard-sidebar">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </aside>
      <main style={{ minWidth: 0 }}>{children}</main>
    </div>
  );
};
