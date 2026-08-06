/**
 * Utility functions for college slug generation and dynamic localized routing.
 */

export const toSlug = (str) => {
  if (!str) return '';
  return String(str)
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove non-word characters except spaces and hyphens
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with a single hyphen
    .replace(/^-+|-+$/g, ''); // Trim leading/trailing hyphens
};

export const getCollegeSlug = (userObj) => {
  if (!userObj || typeof userObj !== 'object') return '';
  if (userObj.college_name) return toSlug(userObj.college_name);
  if (userObj.colleges?.college_name) return toSlug(userObj.colleges.college_name);
  if (userObj.college) return toSlug(userObj.college);
  return '';
};

export const getRoleBasePath = (role, userObj) => {
  let user = userObj;
  if (!user) {
    try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }
  }
  const slug = getCollegeSlug(user);
  const normalizedRole = (role || user.role || '').toLowerCase();

  let section = 'student';
  if (normalizedRole === 'tpo') section = 'tpo';
  else if (normalizedRole === 'super_admin' || normalizedRole === 'college_admin' || normalizedRole === 'sub_admin') section = 'superadmin';

  return slug ? `/${slug}/${section}` : `/${section}`;
};
