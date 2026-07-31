const supabase = require('../config/supabaseAdmin');
const { sendInviteEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');

// =====================================================
// ADMIN HIERARCHY CONTROLLER
// Manages Super Admin, College Admin, and Sub-Admin
// =====================================================

// 1. GET ALL ADMINS (With Search & Filtering)
exports.getAdmins = async (req, res) => {
    try {
        const { search, role, college_id, status } = req.query;
        const currentUser = req.user;

        let query = supabase
            .from('admins')
            .select(`
                *,
                colleges:college_id(id, college_name, college_code),
                creator:created_by(full_name, email)
            `)
            .order('created_at', { ascending: false });

        // Role-based filtering: Non-superadmins only see data for their assigned college
        if (currentUser.role !== 'super_admin' && currentUser.college_id) {
            query = query.eq('college_id', currentUser.college_id);
        }

        // Apply filters
        if (search) {
            query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
        }
        if (role) {
            query = query.eq('role', role);
        }
        if (college_id) {
            query = query.eq('college_id', college_id);
        }
        if (status) {
            query = query.eq('status', status);
        }

        const { data, error } = await query;

        if (error) throw error;

        res.status(200).json({
            success: true,
            data: data,
            count: data.length
        });
    } catch (error) {
        console.error("Error fetching admins:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. GET ADMIN BY ID
exports.getAdminById = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUser = req.user;

        const { data, error } = await supabase
            .from('admins')
            .select(`
                *,
                colleges:college_id(id, college_name, college_code),
                creator:created_by(full_name, email)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;

        // Permission check: College admins can only view admins from their college
        if (currentUser.role === 'college_admin' && data.college_id !== currentUser.college_id) {
            return res.status(403).json({
                success: false,
                message: "Access Denied: You can only view admins from your college"
            });
        }

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Error fetching admin:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 3. CREATE NEW ADMIN (College Admin or Sub-Admin)
exports.createAdmin = async (req, res) => {
    try {
        const { full_name, email, role, college_id, permissions, phone } = req.body;
        const currentUser = req.user;

        console.log("Creating Admin:", { full_name, email, role, college_id });

        // Validation
        if (!full_name || !email || !role) {
            return res.status(400).json({
                success: false,
                message: "Full Name, Email, and Role are required"
            });
        }

        // Role validation
        if (!['college_admin', 'sub_admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Must be 'college_admin' or 'sub_admin'"
            });
        }

        // College ID validation (required for non-super admins)
        if (!college_id) {
            return res.status(400).json({
                success: false,
                message: "College ID is required"
            });
        }

        // Permission checks based on current user role
        if (currentUser.role === 'college_admin') {
            // College admins can only create sub-admins
            if (role !== 'sub_admin') {
                return res.status(403).json({
                    success: false,
                    message: "College Admins can only create Sub-Admins"
                });
            }
            // Must be for their own college
            if (college_id !== currentUser.college_id) {
                return res.status(403).json({
                    success: false,
                    message: "You can only create admins for your own college"
                });
            }
        }

        // Check if admin already exists in public.admins table
        const { data: existingAdmin } = await supabase
            .from('admins')
            .select('id, status, role, full_name')
            .eq('email', email)
            .maybeSingle();

        if (existingAdmin) {
            if ((existingAdmin.status || '').toLowerCase() === 'invited') {
                return res.status(409).json({
                    success: false,
                    code: "INVITE_PENDING",
                    adminId: existingAdmin.id,
                    message: "An invitation is already pending for this email address. Please use the 'Resend Invitation' option to manually dispatch a new activation link."
                });
            }
            return res.status(400).json({
                success: false,
                message: "An active admin with this email address already exists."
            });
        }

        // Check if currentUser.id exists in public.admins table to prevent Foreign Key Violation on created_by
        let creatorId = null;
        if (currentUser?.id) {
            const { data: creatorAdmin } = await supabase
                .from('admins')
                .select('id')
                .eq('id', currentUser.id)
                .maybeSingle();

            if (creatorAdmin) {
                creatorId = currentUser.id;
            }
        }

        // Generate Supabase Auth invite link
        let inviteData = null;
        let createdAuthUserId = null;
        let isNewAuthUser = false;

        const { data: linkData, error: inviteError } = await supabase.auth.admin.generateLink({
            type: 'invite',
            email: email,
            options: {
                data: {
                    full_name,
                    role,
                    college_id
                },
                redirectTo: `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password`
            }
        });

        if (inviteError) {
            console.error("Auth Link Error in create_Admin:", inviteError.message);
            if (inviteError.message?.toLowerCase().includes('already') || inviteError.status === 422) {
                const { data: usersData } = await supabase.auth.admin.listUsers();
                const existingAuthUser = usersData?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
                if (existingAuthUser) {
                    createdAuthUserId = existingAuthUser.id;
                    inviteData = { user: existingAuthUser, properties: {} };
                } else {
                    return res.status(400).json({
                        success: false,
                        message: "Auth Error: " + inviteError.message
                    });
                }
            } else {
                return res.status(400).json({
                    success: false,
                    message: "Auth Error: " + inviteError.message
                });
            }
        } else {
            inviteData = linkData;
            createdAuthUserId = linkData.user?.id;
            isNewAuthUser = true;
        }

        // Generate custom activation JWT valid for 7 days (bot-proof, expires only when password is set)
        const activationToken = jwt.sign(
            { id: createdAuthUserId, userId: createdAuthUserId, email, role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        const customActionLink = `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password?token=${activationToken}`;

        // Send invitation email via Brevo safely
        let emailSent = true;
        let emailErrorMessage = null;
        const emailRes = await sendInviteEmail({
            to: email,
            name: full_name,
            actionLink: customActionLink,
            role: role === 'college_admin' ? 'College Admin' : 'Sub-Admin',
            templateId: process.env.BREVO_ADMIN_TEMPLATE_ID || 3
        });
        emailSent = emailRes.success;
        emailErrorMessage = emailRes.error;

        // Default permissions if not provided
        const defaultPermissions = permissions || {
            dashboard: { view: true },
            colleges: { view: false, create: false, edit: false, delete: false },
            tpos: { view: false, create: false, edit: false, delete: false },
            students: { view: false, create: false, edit: false, delete: false },
            system: { view: false, create: false, edit: false, delete: false },
            admin_hierarchy: { view: false, create: false, edit: false, delete: false }
        };

        // Insert admin record into database
        const { data: dbData, error: dbError } = await supabase
            .from('admins')
            .upsert([{
                id: createdAuthUserId,
                full_name,
                email,
                role,
                college_id,
                created_by: creatorId,
                permissions: defaultPermissions,
                status: 'Invited',
                phone
            }])
            .select(`
                *,
                colleges:college_id(id, college_name, college_code)
            `);

        if (dbError) {
            console.error("Database Insert Error in createAdmin:", dbError.message);
            if (isNewAuthUser && createdAuthUserId) {
                await supabase.auth.admin.deleteUser(createdAuthUserId).catch(err => console.error("Rollback Auth User error:", err));
            }
            return res.status(400).json({
                success: false,
                message: "Database Error: " + dbError.message
            });
        }

        const successMessage = emailSent
            ? "Admin Invited Successfully"
            : `Admin Created Successfully (Email failed: ${emailErrorMessage || 'Check Brevo configuration'})`;

        res.status(201).json({
            success: true,
            message: successMessage,
            data: dbData[0]
        });
    } catch (error) {
        console.error("Server Error in createAdmin:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. UPDATE ADMIN (Details & Permissions)
exports.updateAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, phone, permissions, status } = req.body;
        const currentUser = req.user;

        console.log("Updating Admin:", id, req.body);

        // Fetch existing admin
        const { data: existingAdmin, error: fetchError } = await supabase
            .from('admins')
            .select('*')
            .eq('id', id)
            .single();

        if (fetchError || !existingAdmin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        // Permission checks
        if (currentUser.role === 'college_admin') {
            // College admins can only update sub-admins in their college
            if (existingAdmin.role !== 'sub_admin' || existingAdmin.college_id !== currentUser.college_id) {
                return res.status(403).json({
                    success: false,
                    message: "Access Denied: You can only update Sub-Admins in your college"
                });
            }
        }

        // Prevent editing super admins
        if (existingAdmin.role === 'super_admin' && currentUser.role !== 'super_admin') {
            return res.status(403).json({
                success: false,
                message: "Access Denied: Cannot modify Super Admin accounts"
            });
        }

        // Build update object
        const updateData = {};
        if (full_name) updateData.full_name = full_name;
        if (phone !== undefined) updateData.phone = phone;
        if (permissions) updateData.permissions = permissions;
        if (status) updateData.status = status;

        // Perform update
        const { data, error } = await supabase
            .from('admins')
            .update(updateData)
            .eq('id', id)
            .select(`
                *,
                colleges:college_id(id, college_name, college_code)
            `);

        if (error) throw error;

        res.status(200).json({
            success: true,
            message: "Admin Updated Successfully",
            data: data[0]
        });
    } catch (error) {
        console.error("Server Error in updateAdmin:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 5. DELETE ADMIN (Database + Auth)
exports.deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUser = req.user;

        console.log("Deleting Admin:", id);

        // Fetch admin to check permissions
        const { data: adminToDelete, error: fetchError } = await supabase
            .from('admins')
            .select('*')
            .eq('id', id)
            .single();

        if (fetchError || !adminToDelete) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        // Prevent deleting super admins
        if (adminToDelete.role === 'super_admin') {
            return res.status(403).json({
                success: false,
                message: "Access Denied: Cannot delete Super Admin accounts"
            });
        }

        // College admins can only delete sub-admins in their college
        if (currentUser.role === 'college_admin') {
            if (adminToDelete.role !== 'sub_admin' || adminToDelete.college_id !== currentUser.college_id) {
                return res.status(403).json({
                    success: false,
                    message: "Access Denied: You can only delete Sub-Admins in your college"
                });
            }
        }

        // Delete from database first
        const { error: dbError } = await supabase
            .from('admins')
            .delete()
            .eq('id', id);

        if (dbError) {
            console.error("Database Delete Error:", dbError.message);
            throw dbError;
        }

        // Delete from Supabase Auth
        const { error: authError } = await supabase.auth.admin.deleteUser(id);

        if (authError) {
            console.warn("Auth delete failed, but DB record is gone:", authError.message);
        }

        res.status(200).json({
            success: true,
            message: "Admin Deleted Successfully"
        });
    } catch (error) {
        console.error("Final Delete Error:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 6. GET ADMIN STATISTICS (For Dashboard Cards)
exports.getAdminStats = async (req, res) => {
    try {
        const currentUser = req.user;

        let query = supabase.from('admins').select('role, status, college_id');

        // Filter by college for college admins
        if (currentUser.role === 'college_admin') {
            query = query.eq('college_id', currentUser.college_id);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Calculate stats
        const stats = {
            total: data.length,
            super_admins: data.filter(a => a.role === 'super_admin').length,
            college_admins: data.filter(a => a.role === 'college_admin').length,
            sub_admins: data.filter(a => a.role === 'sub_admin').length,
            active: data.filter(a => a.status === 'Active').length,
            invited: data.filter(a => a.status === 'Invited').length,
            inactive: data.filter(a => a.status === 'Inactive').length
        };

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error("Error fetching admin stats:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 7. GET CURRENT USER PROFILE (With Permissions)
exports.getCurrentUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const { data, error } = await supabase
            .from('admins')
            .select(`
                *,
                colleges:college_id(id, college_name, college_code)
            `)
            .eq('id', userId)
            .single();

        if (error) throw error;

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Error fetching user profile:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 8. RESEND ADMIN INVITATION (7-Day Expiry Link)
exports.resendAdminInvite = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUser = req.user;

        // Fetch admin profile
        const { data: admin, error: fetchError } = await supabase
            .from('admins')
            .select('*')
            .eq('id', id)
            .single();

        if (fetchError || !admin) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found"
            });
        }

        // Permission check
        if (currentUser.role === 'college_admin' && admin.college_id !== currentUser.college_id) {
            return res.status(403).json({
                success: false,
                message: "Access Denied: You can only resend invitations for admins in your college"
            });
        }

        // Generate custom activation JWT valid for 7 days
        const activationToken = jwt.sign(
            { id: admin.id, userId: admin.id, email: admin.email, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        const customActionLink = `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password?token=${activationToken}`;

        // Dispatch email notification
        const emailRes = await sendInviteEmail({
            to: admin.email,
            name: admin.full_name,
            actionLink: customActionLink,
            role: admin.role === 'college_admin' ? 'College Admin' : 'Sub-Admin',
            templateId: process.env.BREVO_ADMIN_TEMPLATE_ID || 3
        });

        if (!emailRes.success) {
            return res.status(500).json({
                success: false,
                message: `Failed to dispatch invitation email: ${emailRes.error}`
            });
        }

        // Update status to Invited
        await supabase
            .from('admins')
            .update({ status: 'Invited' })
            .eq('id', id);

        res.status(200).json({
            success: true,
            message: `Invitation link successfully resent to ${admin.email} (valid for 7 days)`
        });
    } catch (error) {
        console.error("Error resending admin invite:", error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
