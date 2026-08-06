const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 1. Correct Import (Only one line!)
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminHierarchyRoutes = require('./routes/adminHierarchyRoutes');
const tpoRoutes = require('./routes/tpoRoutes');
const studentRoutes = require('./routes/studentRoutes');

// 2. Import the Supabase Client
// (Make sure supabaseAdmin.js has 'module.exports = supabase' at the end)
const supabase = require('./config/supabaseAdmin');

dotenv.config();
const app = express();

// Middlewares
app.use(cors()); //This fixes the Frontend connection error
app.use(express.json());
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin-hierarchy", adminHierarchyRoutes);
app.use("/api/tpo", tpoRoutes);
app.use("/api/student", studentRoutes); 

// Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log(`Test server running on port ${PORT}`);

    // Supabase Connection Test
    try {
        // 3. Using 'supabase' directly here
        const { data, error } = await supabase.from('profiles').select('*').limit(1);

        if (error) {
            console.error(" Supabase connection failed:", error.message);
        } else {
            console.log("Supabase connected successfully!");
        }
    } catch (err) {
        console.error("Unexpected error connecting to Supabase:", err.message);
    }
});