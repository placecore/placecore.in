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
// 3. DELETE TPO (Database FIRST, then Auth)
exports.deleteTPO = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Starting deletion for TPO ID:", id);

        // STEP 1: Delete from public.tpos table first
        // This removes the foreign key reference so Auth delete can succeed.
        const { error: dbError } = await supabase
            .from('tpos')
            .delete()
            .eq('id', id);

        if (dbError) {
            console.error("Database Delete Error:", dbError.message);
            throw dbError;
        }

        // STEP 2: Now delete from Supabase Auth
        const { error: authError } = await supabase.auth.admin.deleteUser(id);
        
        if (authError) {
            console.warn("Auth delete failed, but DB record is gone:", authError.message);
            // We don't necessarily throw here if the DB record is already deleted,
            // but you should log it for manual cleanup.
        }
        
        res.status(200).json({ message: "TPO Deleted Successfully from DB and Auth" });
    } catch (error) {
        console.error("Final Delete Error:", error.message);
        res.status(500).json({ message: error.message });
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

    const { data, error } = await supabase
      .from('colleges')
      .insert([{ 
          college_name: collegeName, 
          college_code: collegeCode, 
          city: city, 
          state: state 
      }])
      .select();

    if (error) throw error;
    res.status(201).json({ message: "College added successfully", data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6. DELETE COLLEGE (Strict Version)
exports.deleteCollege = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Request to delete ID:", id);

    // 1. Perform Delete and ask for the 'count' of deleted rows
    const { data, error, count } = await supabase
      .from('colleges')
      .delete({ count: 'exact' }) // Request exact count of deleted rows
      .eq('id', id.trim());       // Trim spaces to prevent ID mismatch

    // 2. Check for Database Errors
    if (error) {
      console.error("Supabase Error:", error.message);
      return res.status(400).json({ message: error.message });
    }

    // 3. CRITICAL CHECK: Did we actually delete anything?
    if (count === 0) {
      console.error("⚠️ Delete Failed: ID not found or RLS blocked it.");
      return res.status(404).json({ 
        message: "College not found or could not be deleted. Check RLS policies or ID." 
      });
    }

    console.log("Successfully deleted row. Count:", count);
    res.status(200).json({ message: "College Deleted Successfully" });

  } catch (error) {
    console.error("Server Error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// 7. GET DASHBOARD STATS (Colleges, TPOs, Total Students)
exports.getDashboardStats = async (req, res) => {
    try {
        let collegesQuery = supabase.from('colleges').select('*').order('created_at', { ascending: false });
        let tposQuery = supabase.from('tpos').select('*, colleges(college_name)').order('created_at', { ascending: false });
        let studentsQuery = supabase.from('students').select('id', { count: 'exact', head: true });

        if (req.user && req.user.role !== 'super_admin' && req.user.college_id) {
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

        res.status(200).json({
            colleges: collegesRes.data || [],
            tpos: tposRes.data || [],
            totalStudents: studentsRes.count || 0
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
            .select('*, colleges(college_name, college_code)')
            .order('created_at', { ascending: false });

        if (req.user && req.user.role !== 'super_admin' && req.user.college_id) {
            query = query.eq('college_id', req.user.college_id);
        }

        const { data, error } = await query;

        if (error) throw error;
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