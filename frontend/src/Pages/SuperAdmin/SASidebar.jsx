import React, { useEffect } from 'react';
import {
  LayoutDashboard, Building2, UserCog, Briefcase,
  GraduationCap, ServerCog, LogOut, Zap, X, Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePermissions } from '../../context/PermissionsContext';
import { getRoleBasePath } from '../../utils/slugUtils';

const ALL_NAV_ITEMS = [
  { id: 'dashboard',       label: 'Dashboard',        icon: LayoutDashboard },
  { id: 'colleges',        label: 'Colleges',         icon: Building2       },
  { id: 'tpos',            label: 'TPOs',             icon: UserCog         },
  { id: 'drives',          label: 'Placement Drives', icon: Briefcase       },
  { id: 'students',        label: 'Students',         icon: GraduationCap   },
  { id: 'system',          label: 'System',           icon: ServerCog       },
  { id: 'admin_hierarchy', label: 'Admin Hierarchy',  icon: Users           },
];

const SASidebar = ({ activeTab, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, permissions, isSuperAdmin, logout } = usePermissions();

  useEffect(() => {
    if (document.getElementById('pc-sora-font')) return;
    const link  = document.createElement('link');
    link.id   = 'pc-sora-font';
    link.rel  = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  const handleNav = (id) => {
    const basePath = getRoleBasePath(user?.role || 'super_admin', user);
    navigate(`${basePath}/${id}`);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/superadmin/login', { replace: true });
  };

  // Determine visible nav items based on permissions
  const visibleNavItems = ALL_NAV_ITEMS.filter(item => {
    // Super admins see everything
    if (isSuperAdmin()) return true;
    // Others only see modules they have 'view' permission for
    return permissions?.[item.id]?.view === true;
  });

  // Get initials from full_name
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'SA';

  const roleLabels = {
    super_admin: 'Super Admin',
    college_admin: 'College Admin',
    sub_admin: 'Sub Admin'
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-full z-30
        w-[228px] bg-white border-r border-gray-100
        flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
      `}>

        {/* Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
              <Zap size={15} className="text-white" />
            </div>
            <div>
              <span style={{ fontFamily: "'Sora', sans-serif" }} className="font-bold text-gray-900 text-sm">
                PlaceCore
              </span>
              <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-widest leading-tight mt-0.5">
                Admin Console
              </span>
            </div>
          </div>
          <button className="p-1 text-gray-400 hover:text-gray-700 transition-colors lg:hidden" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="mx-4 h-px bg-gray-100 flex-shrink-0" />

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 pt-3 pb-2 space-y-0.5">
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-3 pb-2">Navigation</p>
          {visibleNavItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                  text-sm font-medium transition-all duration-150
                  ${active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}
                `}
              >
                <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 bg-white/60 rounded-full" />}
              </button>
            );
          })}
        </nav>

        <div className="mx-4 h-px bg-gray-100 flex-shrink-0" />

        {/* Footer */}
        <div className="px-3 py-3 flex-shrink-0 space-y-1">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-800 truncate">
                {user?.full_name || 'Admin'}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {roleLabels[user?.role] || 'Admin'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>

      </aside>
    </>
  );
};

export default SASidebar;