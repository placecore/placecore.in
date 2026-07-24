import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const PermissionsContext = createContext(null);

export const PermissionsProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserFromToken();
  }, []);

  const loadUserFromToken = () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const decoded = jwtDecode(token);
        setUser({
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
          college_id: decoded.college_id
        });
        setPermissions(decoded.permissions || {});
      }
    } catch (error) {
      console.error('Error decoding token:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser({
      id: userData.id,
      email: userData.email,
      role: userData.role,
      college_id: userData.college_id
    });
    setPermissions(userData.permissions || {});
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setPermissions(null);
  };

  const refreshPermissions = () => {
    loadUserFromToken();
  };

  // Helper: Check if user has specific permission
  const hasPermission = (module, action) => {
    if (!permissions || !user) return false;
    
    // Super admins have all permissions
    if (user.role === 'super_admin') return true;
    
    // Check module permissions
    return permissions[module]?.[action] === true;
  };

  // Helper: Check if user can view module
  const canView = (module) => hasPermission(module, 'view');

  // Helper: Check if user can create in module
  const canCreate = (module) => hasPermission(module, 'create');

  // Helper: Check if user can edit in module
  const canEdit = (module) => hasPermission(module, 'edit');

  // Helper: Check if user can delete in module
  const canDelete = (module) => hasPermission(module, 'delete');

  // Helper: Get visible modules for sidebar
  const getVisibleModules = () => {
    if (!permissions || !user) return [];
    
    // Super admins see everything
    if (user.role === 'super_admin') {
      return ['dashboard', 'colleges', 'tpos', 'students', 'system', 'admin_hierarchy'];
    }
    
    // Filter modules where user has 'view' permission
    return Object.keys(permissions).filter(module => 
      permissions[module]?.view === true
    );
  };

  // Helper: Check if user is super admin
  const isSuperAdmin = () => user?.role === 'super_admin';

  // Helper: Check if user is college admin
  const isCollegeAdmin = () => user?.role === 'college_admin';

  // Helper: Check if user is sub admin
  const isSubAdmin = () => user?.role === 'sub_admin';

  const value = {
    user,
    permissions,
    loading,
    login,
    logout,
    refreshPermissions,
    hasPermission,
    canView,
    canCreate,
    canEdit,
    canDelete,
    getVisibleModules,
    isSuperAdmin,
    isCollegeAdmin,
    isSubAdmin
  };

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissions = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
};

export default PermissionsContext;
