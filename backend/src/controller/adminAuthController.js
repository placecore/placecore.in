const supabase = require('../config/supabaseAdmin'); // Aapki config file
const jwt = require('jsonwebtoken');

exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;

  console.log("Admin Login Attempt:", email);

  try {
    // 1. Authenticate with Supabase Auth (use disposable client so shared supabaseAdmin keeps service_role)
    const authClient = supabase.createAuthClient();
    const { data: authData, error: authError } = await authClient.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (authError) {
      console.log("Supabase Auth Error:", authError.message);
      return res.status(401).json({
        message: "Login Failed",
        error: "Invalid email or password"
      });
    }

    console.log("User Authenticated:", authData.user.id);

    // 2. Fetch admin details from admins table (including role and permissions)
    const { data: adminData, error: adminError } = await supabase
      .from('admins')
      .select('id, full_name, email, role, college_id, permissions, status, colleges(id, college_name, college_code)')
      .eq('id', authData.user.id)
      .single();

    if (adminError || !adminData) {
      console.log("Admin Record Not Found:", adminError?.message);
      return res.status(403).json({
        message: "Access Denied",
        error: "User is not registered as an admin"
      });
    }

    // 3. Check if admin account is active
    if (adminData.status !== 'Active') {
      return res.status(403).json({
        message: "Account Inactive",
        error: `Your account status is: ${adminData.status}`
      });
    }

    // 4. Update last_login timestamp
    await supabase
      .from('admins')
      .update({ last_login: new Date().toISOString() })
      .eq('id', adminData.id);

    const collegeName = adminData.colleges?.college_name || '';
    const collegeCode = adminData.colleges?.college_code || '';

    // 5. Create JWT token with role and permissions
    const token = jwt.sign(
      { 
        id: adminData.id, 
        email: adminData.email, 
        role: adminData.role,
        college_id: adminData.college_id,
        college_name: collegeName,
        permissions: adminData.permissions
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 6. Success Response
    return res.status(200).json({
      message: "Login Successful",
      token: token,
      user: {
        id: adminData.id,
        full_name: adminData.full_name,
        email: adminData.email,
        role: adminData.role,
        college_id: adminData.college_id,
        college_name: collegeName,
        college_code: collegeCode,
        permissions: adminData.permissions
      }
    });

  } catch (err) {
    console.error("Server Error in adminLogin:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};