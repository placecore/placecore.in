import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, UserCheck, UserCog, Shield, Search, Plus, Edit2,
  Trash2, Building2, Mail, AlertTriangle, RefreshCw, ChevronDown, Send, Eye, X, Phone
} from 'lucide-react';
import AdminFormModal from './components/AdminFormModal';
import {
  getAdmins,
  getAdminStats,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  resendAdminInvite
} from '../../services/adminHierarchyService';
import { usePermissions } from '../../context/PermissionsContext';

// =====================================================
// Role Badge Component
// =====================================================
const RoleBadge = ({ role }) => {
  const styles = {
    super_admin: 'bg-purple-100 text-purple-700 border-purple-200',
    college_admin: 'bg-blue-100 text-blue-700 border-blue-200',
    sub_admin: 'bg-gray-100 text-gray-600 border-gray-200'
  };

  const labels = {
    super_admin: 'Super Admin',
    college_admin: 'College Admin',
    sub_admin: 'Sub Admin'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-full border ${styles[role] || styles.sub_admin}`}>
      <Shield size={10} className="mr-1" />
      {labels[role] || role}
    </span>
  );
};

// =====================================================
// Status Badge Component
// =====================================================
const StatusBadge = ({ status }) => {
  const styles = {
    Active: 'bg-green-100 text-green-700',
    Invited: 'bg-yellow-100 text-yellow-700',
    Inactive: 'bg-gray-100 text-gray-500',
    Suspended: 'bg-red-100 text-red-600'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full ${styles[status] || styles.Inactive}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1" />
      {status}
    </span>
  );
};

// =====================================================
// Stats Card Component
// =====================================================
const StatsCard = ({ title, value, icon: Icon, color, bgColor }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center flex-shrink-0`}>
      <Icon size={22} className={color} />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value ?? 0}</p>
      <p className="text-sm text-gray-500 mt-0.5">{title}</p>
    </div>
  </div>
);

// =====================================================
// Permission Summary Tag
// =====================================================
const PermissionSummary = ({ permissions = {} }) => {
  if (!permissions || Object.keys(permissions).length === 0) {
    return <span className="text-xs text-gray-400">No permissions</span>;
  }

  const writeModules = [];
  const readModules = [];

  Object.entries(permissions).forEach(([module, perms]) => {
    if (!perms) return;
    const hasWrite = perms.create || perms.edit || perms.delete;
    const hasRead = perms.view;

    if (hasWrite) writeModules.push(module);
    else if (hasRead) readModules.push(module);
  });

  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {writeModules.length > 0 && (
        <span className="px-2 py-0.5 text-[10px] font-medium bg-blue-50 text-blue-600 rounded-full border border-blue-100">
          {writeModules.length} write
        </span>
      )}
      {readModules.length > 0 && (
        <span className="px-2 py-0.5 text-[10px] font-medium bg-gray-50 text-gray-500 rounded-full border border-gray-200">
          {readModules.length} read only
        </span>
      )}
    </div>
  );
};

// =====================================================
// Delete Confirm Modal
// =====================================================
const DeleteConfirmModal = ({ isOpen, admin, onConfirm, onCancel, loading }) => {
  if (!isOpen || !admin) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={22} className="text-red-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Delete Admin</h2>
            <p className="text-sm text-gray-500">This action cannot be undone</p>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-900">{admin.full_name}</span>?
          Their account, access, and all associated data will be permanently removed.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Deleting...' : 'Delete Admin'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── View Admin Details Modal ── */
const ViewAdminModal = ({ admin, onClose }) => {
  if (!admin) return null;
  const colName = admin.colleges?.college_name || 'Global / All Institutions';
  const colCode = admin.colleges?.college_code || '';

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-bold text-lg flex items-center justify-center shadow-sm shadow-blue-100 flex-shrink-0">
              {(admin.full_name || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{admin.full_name || 'Admin User'}</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <RoleBadge role={admin.role} />
                <StatusBadge status={admin.status} />
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Info Grid */}
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Official Email</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{admin.email || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone Number</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{admin.phone || '—'}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Scope / Institution</p>
            <p className="font-bold text-gray-800 text-sm">{colName}</p>
            {colCode && <p className="text-[10px] font-mono text-gray-400">Code: {colCode}</p>}
          </div>

          {/* Module Permissions Matrix */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Module Access Permissions</p>
            <PermissionSummary permissions={admin.permissions} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Created By</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{admin.created_by_name || admin.created_by || 'System Admin'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Onboarded Date</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">
                {admin.created_at ? new Date(admin.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <button onClick={onClose} className="w-full py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors">
            Close View
          </button>
        </div>
      </div>
    </div>
  );
};

// =====================================================
// Admin Card Component
// =====================================================
const AdminCard = ({ admin, onView, onEdit, onDelete, onResend, canEdit, canDelete }) => {
  const initials = admin.full_name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-gray-200 transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{admin.full_name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <RoleBadge role={admin.role} />
              <StatusBadge status={admin.status} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onView(admin)}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="View Details"
          >
            <Eye size={15} />
          </button>
          {admin.status === 'Invited' && onResend && (
            <button
              onClick={() => onResend(admin)}
              className="px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-200 flex items-center gap-1"
              title="Resend Activation Link (Valid for 7 days)"
            >
              <Send size={12} />
              Resend Invite
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(admin)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit"
            >
              <Edit2 size={15} />
            </button>
          )}
          {canDelete && admin.role !== 'super_admin' && (
            <button
              onClick={() => onDelete(admin)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Mail size={12} />
          <span className="truncate">{admin.email}</span>
        </div>

        {admin.colleges && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Building2 size={12} />
            <span className="truncate">{admin.colleges.college_name}</span>
          </div>
        )}
      </div>

      <PermissionSummary permissions={admin.permissions} />
    </div>
  );
};

// =====================================================
// MAIN COMPONENT: SAAdminHierarchy
// =====================================================
const SAAdminHierarchy = () => {
  const { user, canCreate, canEdit, canDelete } = usePermissions();

  const [admins, setAdmins] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [viewAdmin, setViewAdmin] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [toast, setToast] = useState(null);

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch admins with debounce
  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAdmins(searchQuery, {
        role: roleFilter,
        status: statusFilter
      });
      setAdmins(response.data || []);
    } catch (error) {
      console.error('Error fetching admins:', error);
      showToast('Failed to load admins', 'error');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, roleFilter, statusFilter]);

  // Fetch stats
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await getAdminStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleCreateSubmit = async (formData) => {
    const response = await createAdmin(formData);
    showToast(`Admin "${formData.full_name}" invited successfully`);
    await fetchAdmins();
    await fetchStats();
    return response;
  };

  const handleEditSubmit = async (formData) => {
    const response = await updateAdmin(selectedAdmin.id, formData);
    showToast(`Admin "${formData.full_name}" updated successfully`);
    await fetchAdmins();
    return response;
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    try {
      await deleteAdmin(selectedAdmin.id);
      showToast(`Admin "${selectedAdmin.full_name}" deleted`);
      setDeleteModalOpen(false);
      setSelectedAdmin(null);
      await fetchAdmins();
      await fetchStats();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete admin', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleResendInvite = async (admin) => {
    try {
      const response = await resendAdminInvite(admin.id);
      showToast(response.message || `Invitation link resent to ${admin.email}`);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to resend invitation link', 'error');
    }
  };

  const handleEditClick = (admin) => {
    setSelectedAdmin(admin);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (admin) => {
    setSelectedAdmin(admin);
    setDeleteModalOpen(true);
  };

  return (
    <div className="space-y-6">

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
          toast.type === 'error'
            ? 'bg-red-600 text-white'
            : 'bg-gray-900 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Hierarchy</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage platform admin roles and permissions</p>
        </div>
        {canCreate('admin_hierarchy') && (
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 shadow-sm shadow-blue-200 transition-all"
          >
            <Plus size={16} />
            Create Admin
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Admins"
          value={statsLoading ? '—' : stats?.total}
          icon={Users}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatsCard
          title="College Admins"
          value={statsLoading ? '—' : stats?.college_admins}
          icon={UserCog}
          color="text-purple-600"
          bgColor="bg-purple-50"
        />
        <StatsCard
          title="Sub Admins"
          value={statsLoading ? '—' : stats?.sub_admins}
          icon={UserCheck}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatsCard
          title="Active"
          value={statsLoading ? '—' : stats?.active}
          icon={Shield}
          color="text-green-600"
          bgColor="bg-green-50"
        />
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Roles</option>
              <option value="college_admin">College Admin</option>
              <option value="sub_admin">Sub Admin</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Inactive">Inactive</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <button
            onClick={fetchAdmins}
            className="p-2.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 border border-gray-200 rounded-xl transition-colors"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Admins Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : admins.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-gray-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">No Admins Found</h3>
          <p className="text-sm text-gray-500 mb-6">
            {searchQuery ? 'No admins match your search. Try different keywords.' : 'Get started by creating your first admin.'}
          </p>
          {canCreate('admin_hierarchy') && (
            <button
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              Create Admin
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {admins.map(admin => (
            <AdminCard
              key={admin.id}
              admin={admin}
              onView={admin => { setViewAdmin(admin); setViewModalOpen(true); }}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onResend={handleResendInvite}
              canEdit={canEdit('admin_hierarchy') && admin.role !== 'super_admin'}
              canDelete={canDelete('admin_hierarchy') && admin.role !== 'super_admin'}
            />
          ))}
        </div>
      )}

      {/* Admin Count */}
      {!loading && admins.length > 0 && (
        <p className="text-xs text-gray-400 text-right">
          Showing {admins.length} admin{admins.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* View Admin Modal */}
      {viewModalOpen && (
        <ViewAdminModal
          admin={viewAdmin}
          onClose={() => {
            setViewModalOpen(false);
            setViewAdmin(null);
          }}
        />
      )}

      {/* Create Admin Modal */}
      <AdminFormModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        currentUserRole={user?.role}
      />

      {/* Edit Admin Modal */}
      <AdminFormModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedAdmin(null);
        }}
        onSubmit={handleEditSubmit}
        initialData={selectedAdmin}
        currentUserRole={user?.role}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        admin={selectedAdmin}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelectedAdmin(null);
        }}
        loading={deleteLoading}
      />

    </div>
  );
};

export default SAAdminHierarchy;
