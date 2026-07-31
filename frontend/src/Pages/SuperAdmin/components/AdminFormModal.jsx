import React, { useState, useEffect } from 'react';
import { X, User, Mail, Shield, Building2, Phone } from 'lucide-react';
import { getColleges } from '../../../services/adminService';

const MODULES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'colleges', label: 'Colleges' },
  { id: 'tpos', label: 'TPOs' },
  { id: 'drives', label: 'Placement Drives' },
  { id: 'students', label: 'Students' },
  { id: 'system', label: 'System' },
  { id: 'admin_hierarchy', label: 'Admin Hierarchy' }
];

const ACTIONS = ['view', 'create', 'edit', 'delete'];

const AdminFormModal = ({ isOpen, onClose, onSubmit, initialData = null, currentUserRole }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'sub_admin',
    college_id: '',
    phone: '',
    permissions: {}
  });

  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Initialize default permissions
  useEffect(() => {
    const defaultPermissions = {};
    MODULES.forEach(module => {
      defaultPermissions[module.id] = {
        view: module.id === 'dashboard', // Dashboard view is true by default
        create: false,
        edit: false,
        delete: false
      };
    });
    
    if (initialData) {
      setFormData({
        full_name: initialData.full_name || '',
        email: initialData.email || '',
        role: initialData.role || 'sub_admin',
        college_id: initialData.college_id || '',
        phone: initialData.phone || '',
        permissions: initialData.permissions || defaultPermissions
      });
    } else {
      setFormData(prev => ({ ...prev, permissions: defaultPermissions }));
    }
  }, [initialData]);

  // Fetch colleges
  useEffect(() => {
    if (isOpen) {
      fetchColleges();
    }
  }, [isOpen]);

  const fetchColleges = async () => {
    try {
      const data = await getColleges();
      setColleges(data);
    } catch (error) {
      console.error('Error fetching colleges:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePermissionChange = (module, action) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [module]: {
          ...prev.permissions[module],
          [action]: !prev.permissions[module][action]
        }
      }
    }));
  };

  const handleSelectAll = (module, value) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [module]: {
          view: value,
          create: value,
          edit: value,
          delete: value
        }
      }
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.college_id) {
      newErrors.college_id = 'College is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit(formData);
      handleClose();
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: error.response?.data?.message || 'Failed to save admin' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      full_name: '',
      email: '',
      role: 'sub_admin',
      college_id: '',
      phone: '',
      permissions: {}
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  const isEditMode = Boolean(initialData);
  const canCreateCollegeAdmin = currentUserRole === 'super_admin';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditMode ? 'Edit Admin' : 'Create New Admin'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEditMode ? 'Update admin details and permissions' : 'Invite a new admin to PlaceCore'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 space-y-6">
            
            {/* Basic Info Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User size={14} className="inline mr-1" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border ${errors.full_name ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="John Doe"
                  />
                  {errors.full_name && <p className="text-xs text-red-500 mt-1">{errors.full_name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail size={14} className="inline mr-1" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isEditMode}
                    className={`w-full px-4 py-2.5 border ${errors.email ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${isEditMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                    placeholder="john@example.com"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Shield size={14} className="inline mr-1" />
                    Role *
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    disabled={isEditMode || !canCreateCollegeAdmin}
                    className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${isEditMode || !canCreateCollegeAdmin ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                  >
                    {canCreateCollegeAdmin && <option value="college_admin">College Admin</option>}
                    <option value="sub_admin">Sub Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Building2 size={14} className="inline mr-1" />
                    College *
                  </label>
                  <select
                    name="college_id"
                    value={formData.college_id}
                    onChange={handleInputChange}
                    disabled={isEditMode}
                    className={`w-full px-4 py-2.5 border ${errors.college_id ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${isEditMode ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                  >
                    <option value="">Select College</option>
                    {colleges.map(college => (
                      <option key={college.id} value={college.id}>
                        {college.college_name}
                      </option>
                    ))}
                  </select>
                  {errors.college_id && <p className="text-xs text-red-500 mt-1">{errors.college_id}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone size={14} className="inline mr-1" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    maxLength={10}
                    onChange={e => {
                      const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData(prev => ({ ...prev, phone: digitsOnly }));
                      setErrors(prev => ({ ...prev, phone: '' }));
                    }}
                    className="w-full px-4 py-2.5 font-mono border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="10-digit phone number (e.g. 9876543210)"
                  />
                </div>

              </div>
            </div>

            {/* Permissions Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Module Permissions</h3>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Module
                      </th>
                      {ACTIONS.map(action => (
                        <th key={action} className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          {action}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        All
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {MODULES.map(module => {
                      const modulePerms = formData.permissions[module.id] || {};
                      const allSelected = ACTIONS.every(action => modulePerms[action]);
                      
                      return (
                        <tr key={module.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {module.label}
                          </td>
                          {ACTIONS.map(action => (
                            <td key={action} className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={modulePerms[action] || false}
                                onChange={() => handlePermissionChange(module.id, action)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                              />
                            </td>
                          ))}
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleSelectAll(module.id, !allSelected)}
                              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                                allSelected
                                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {allSelected ? 'Deselect' : 'Select All'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{errors.submit}</p>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Saving...' : isEditMode ? 'Update Admin' : 'Create Admin'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default AdminFormModal;
