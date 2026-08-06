const supabase = require('../config/supabaseAdmin');
const { sendInviteEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');

// 1. GET ALL TPOs
exports.getTPOs = async (req, res) => {
    try {
        let query = supabase
            .from('tpos')
            .select('*, colleges(college_name)')
            .order('created_at', { ascending: false });

        if (req.user && req.user.role !== 'super_admin' && req.user.college_id) {
            query = query.eq('college_id', req.user.college_id);
        }

        const { data, error } = await query;

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        console.error("Error fetching TPOs:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 2. ADD TPO (Robust error handling & graceful Brevo email integration)
exports.addTPO = async (req, res) => {
    try {
        const { full_name, email, college_id } = req.body;
        console.log("Generating Link & Adding TPO:", { full_name, email, college_id });

        if (!full_name || !email || !college_id) {
            return res.status(400).json({ message: "Full Name, Email, and College are required." });
        }

        // Check if user already exists in public.tpos table
        const { data: existingTPO } = await supabase
            .from('tpos')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existingTPO) {
            return res.status(400).json({ message: "A TPO with this email already exists." });
        }

        // Generate Supabase Auth invite link
        let inviteData = null;
        let createdAuthUserId = null;
        let isNewAuthUser = false;

        const { data: linkData, error: inviteError } = await supabase.auth.admin.generateLink({
            type: 'invite',
            email: email,
            options: {
                data: { full_name, role: 'tpo', college_id },
                redirectTo: `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password`
            }
        });

        if (inviteError) {
            console.error("Auth Link Error in addTPO:", inviteError.message);
            if (inviteError.message?.toLowerCase().includes('already') || inviteError.status === 422) {
                const { data: usersData } = await supabase.auth.admin.listUsers();
                const existingAuthUser = usersData?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
                if (existingAuthUser) {
                    createdAuthUserId = existingAuthUser.id;
                    inviteData = { user: existingAuthUser, properties: {} };
                } else {
                    return res.status(400).json({ message: "Auth Error: " + inviteError.message });
                }
            } else {
                return res.status(400).json({ message: "Auth Error: " + inviteError.message });
            }
        } else {
            inviteData = linkData;
            createdAuthUserId = linkData.user?.id;
            isNewAuthUser = true;
        }

        // Generate custom activation JWT valid for 7 days (bot-proof, expires only when password is set)
        const activationToken = jwt.sign(
            { id: createdAuthUserId, userId: createdAuthUserId, email, role: 'tpo' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        const customActionLink = `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password?token=${activationToken}`;

        // Send email via Brevo
        let emailSent = true;
        let emailErrorMessage = null;
        const emailRes = await sendInviteEmail({
            to: email,
            name: full_name,
            actionLink: customActionLink,
            role: 'Training & Placement Officer (TPO)',
            templateId: process.env.BREVO_TPO_TEMPLATE_ID || 2
        });
        emailSent = emailRes.success;
        emailErrorMessage = emailRes.error;

        // Insert TPO details into public.tpos table
        const { data: dbData, error: dbError } = await supabase
            .from('tpos')
            .upsert([{ 
                id: createdAuthUserId, 
                full_name, 
                email, 
                college_id, 
                status: 'Invited'
            }])
            .select();

        if (dbError) {
            console.error("Database Insert Error in addTPO:", dbError.message);
            if (isNewAuthUser && createdAuthUserId) {
                await supabase.auth.admin.deleteUser(createdAuthUserId).catch(err => console.error("Rollback Auth User error:", err));
            }
            return res.status(400).json({ message: "Database Error: " + dbError.message });
        }

        const successMessage = emailSent 
            ? "TPO Invited Successfully" 
            : `TPO Created Successfully (Email failed: ${emailErrorMessage || 'Check Brevo configuration'})`;

        res.status(201).json({ message: successMessage, data: dbData });
    } catch (error) {
        console.error("Server Error in addTPO:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 3. DELETE TPO (Auth + Database)
// 3. DELETE / DISABLE TPO (Preserves student and institutional data)
exports.deleteTPO = async (req, res) => {
    try {
        const { id } = req.params;
        const targetId = (id || '').trim();
        console.log("Request to delete/disable TPO ID:", targetId);

        if (!targetId) {
            return res.status(400).json({ message: "TPO ID is required." });
        }

        // Disable/Deactivate TPO account to preserve data integrity and audit history
        const { data, error } = await supabase
            .from('tpos')
            .update({ status: 'Inactive' })
            .eq('id', targetId)
            .select();

        if (error) {
            console.error("Database Disable Error in deleteTPO:", error.message);
            return res.status(400).json({ message: error.message });
        }

        return res.status(200).json({ 
            message: "TPO account disabled (Deactivated) successfully.", 
            disabled: true, 
            status: 'Inactive',
            data: data[0]
        });
    } catch (error) {
        console.error("Delete/Disable TPO Error:", error.message);
        return res.status(500).json({ message: error.message });
    }
};

// TOGGLE TPO STATUS (Active / Inactive)
exports.toggleTPOStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const targetStatus = status || 'Inactive';

        const { data, error } = await supabase
            .from('tpos')
            .update({ status: targetStatus })
            .eq('id', id)
            .select();

        if (error) throw error;
        return res.status(200).json({ message: `TPO status updated to ${targetStatus}`, data: data[0] });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// 4. Logic for Getting All Colleges
exports.getColleges = async (req, res) => {
  try {
    let query = supabase
      .from('colleges')
      .select('*')
      .order('created_at', { ascending: false });

    if (req.user && req.user.role !== 'super_admin' && req.user.college_id) {
      query = query.eq('id', req.user.college_id);
    }

    const { data, error } = await query;

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 5. Logic for Adding a College
exports.addCollege = async (req, res) => {
  const { collegeName, collegeCode, city, state } = req.body;

  try {
    if (!collegeName || !collegeCode) {
      return res.status(400).json({ error: "College Name and Code are required" });
    }

    let insertObj = { 
        college_name: collegeName, 
        college_code: collegeCode, 
        city: city, 
        state: state,
        status: 'Active'
    };

    let { data, error } = await supabase
      .from('colleges')
      .insert([insertObj])
      .select();

    // Fallback if status column has not been added to colleges table yet
    if (error && error.message.includes('status')) {
      delete insertObj.status;
      const fallbackRes = await supabase.from('colleges').insert([insertObj]).select();
      data = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error) throw error;
    res.status(201).json({ message: "College added successfully", data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6. DELETE / DISABLE COLLEGE (Preserves institutional records)
exports.deleteCollege = async (req, res) => {
  try {
    const { id } = req.params;
    const targetId = (id || '').trim();
    console.log("Request to delete/disable College ID:", targetId);

    if (!targetId) {
      return res.status(400).json({ message: "College ID is required." });
    }

    // Try updating college status if column exists
    const { error: colErr } = await supabase.from('colleges').update({ status: 'Inactive' }).eq('id', targetId);
    if (colErr) {
      console.warn("Colleges status column update notice:", colErr.message);
    }

    // Disable all associated TPOs, Students, and Admins under this college ID
    await supabase.from('tpos').update({ status: 'Inactive' }).eq('college_id', targetId).catch(e => console.warn(e.message));
    await supabase.from('students').update({ status: 'Inactive' }).eq('college_id', targetId).catch(e => console.warn(e.message));
    await supabase.from('admins').update({ status: 'Inactive' }).eq('college_id', targetId).catch(e => console.warn(e.message));

    return res.status(200).json({ 
      message: "College and all associated TPO & Student accounts disabled (Deactivated) successfully.", 
      disabled: true, 
      status: 'Inactive' 
    });

  } catch (error) {
    console.error("Server Error in deleteCollege:", error.message);
    return res.status(500).json({ message: error.message });
  }
};

// TOGGLE COLLEGE STATUS (Active / Inactive)
exports.toggleCollegeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const targetStatus = status || 'Inactive';

    // Try updating colleges status column if present
    const { data, error } = await supabase
      .from('colleges')
      .update({ status: targetStatus })
      .eq('id', id)
      .select();

    if (error) {
      console.warn("Colleges status column update notice:", error.message);
    }

    // Synchronize TPOs and Students status with College
    if (targetStatus === 'Inactive') {
      await supabase.from('tpos').update({ status: 'Inactive' }).eq('college_id', id).catch(() => {});
      await supabase.from('students').update({ status: 'Inactive' }).eq('college_id', id).catch(() => {});
      await supabase.from('admins').update({ status: 'Inactive' }).eq('college_id', id).catch(() => {});
    } else if (targetStatus === 'Active') {
      await supabase.from('tpos').update({ status: 'Active' }).eq('college_id', id).catch(() => {});
      await supabase.from('students').update({ status: 'Active' }).eq('college_id', id).catch(() => {});
      await supabase.from('admins').update({ status: 'Active' }).eq('college_id', id).catch(() => {});
    }

    return res.status(200).json({ 
      message: `College accounts updated to ${targetStatus}`, 
      data: (data && data[0]) ? data[0] : { id, status: targetStatus }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 7. GET DASHBOARD STATS (Colleges, TPOs, Total Students)
exports.getDashboardStats = async (req, res) => {
    try {
        let collegesQuery = supabase.from('colleges').select('*').order('created_at', { ascending: false });
        let tposQuery = supabase.from('tpos').select('*, colleges(id, college_name)').order('created_at', { ascending: false });
        let studentsQuery = supabase.from('students').select('id, college_id');

        const userRole = (req.user?.role || '').toLowerCase();
        const isSuperAdmin = !req.user || userRole === 'super_admin' || userRole === 'superadmin';

        if (!isSuperAdmin && req.user?.college_id) {
            collegesQuery = collegesQuery.eq('id', req.user.college_id);
            tposQuery = tposQuery.eq('college_id', req.user.college_id);
            studentsQuery = studentsQuery.eq('college_id', req.user.college_id);
        }

        const [collegesRes, tposRes, studentsRes] = await Promise.all([
            collegesQuery,
            tposQuery,
            studentsQuery
        ]);

        if (collegesRes.error) throw collegesRes.error;
        if (tposRes.error) throw tposRes.error;

        const totalStudents = Array.isArray(studentsRes.data) ? studentsRes.data.length : (studentsRes.count || 0);

        res.status(200).json({
            colleges: collegesRes.data || [],
            tpos: tposRes.data || [],
            totalStudents: totalStudents
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 8. GET ALL STUDENTS (For SuperAdmin / College-Scoped View)
exports.getStudents = async (req, res) => {
    try {
        let query = supabase
            .from('students')
            .select('*, colleges(id, college_name, college_code)')
            .order('created_at', { ascending: false });

        const userRole = (req.user?.role || '').toLowerCase();
        const isSuperAdmin = !req.user || userRole === 'super_admin' || userRole === 'superadmin';

        if (!isSuperAdmin && req.user?.college_id) {
            query = query.eq('college_id', req.user.college_id);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Supabase Error in getStudents:", error.message);
            throw error;
        }

        res.status(200).json(data || []);
    } catch (error) {
        console.error("Error fetching students:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 9. GET ALL DRIVES FOR ADMIN
exports.getAllDrives = async (req, res) => {
    try {
        const { college_id, status } = req.query;
        let query = supabase.from('placement_drives').select('*, colleges(college_name, college_code)').order('created_at', { ascending: false });
        
        if (req.user && req.user.role !== 'super_admin' && req.user.college_id) {
            query = query.eq('college_id', req.user.college_id);
        } else if (college_id) {
            query = query.eq('college_id', college_id);
        }

        const { data, error } = await query;
        if (error) throw error;

        const today = new Date();
        let processedDrives = (data || []).map(drive => {
            const driveDate = drive.drive_date ? new Date(drive.drive_date) : null;
            const deadline = drive.last_date ? new Date(drive.last_date) : null;
            let currentStatus = drive.status || 'Active';

            if (driveDate && today > driveDate) {
                currentStatus = 'Completed';
            } else if (deadline && today >= deadline && driveDate && today <= driveDate) {
                currentStatus = 'Interviewing';
            } else if (deadline && today <= deadline) {
                currentStatus = 'Active';
            }

            return { ...drive, calculated_status: currentStatus };
        });

        if (status && status !== 'All') {
            processedDrives = processedDrives.filter(d => 
                (d.calculated_status || d.status || '').toLowerCase() === status.toLowerCase()
            );
        }

        res.status(200).json({ success: true, drives: processedDrives });
    } catch (error) {
        console.error("Error fetching all drives for admin:", error.message);
        res.status(500).json({ message: error.message });
    }
};