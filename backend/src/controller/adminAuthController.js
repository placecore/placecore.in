const supabase = require('../config/supabaseAdmin'); // Aapki config file
const jwt = require('jsonwebtoken');

exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;

  console.log("Login attempt Received:", email); // Debugging ke liye

  try {
    // 1. Supabase Auth se pucho: "Kya ye email/password sahi hai?"
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    // Agar Supabase ne mana kar diya (Error aayi)
    if (error) {
      console.log("Supabase Error:", error.message);
      return res.status(401).json({
        message: "Login Failed",
        error: "invalid login credential"
      });
    }

    // 2. Agar Login Sahi hai, toh User ID mil jayegi
    console.log("User Found ID:", data.user.id);

    // 3. (Optional) Yahan aap Table check kar sakte hain ki role admin hai ya nahi
    // Filhal hum seedha Token bana dete hain

    const token = jwt.sign(
      { id: data.user.id, email: data.user.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // 4. Success Response
    return res.status(200).json({
      message: "Login Successful",
      token: token,
    });

  } catch (err) {
    console.log("Server Error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};