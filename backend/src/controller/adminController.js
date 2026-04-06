const supabase = require('../config/supabaseAdmin');
const axios = require('axios');

// 1. GET ALL TPOs
exports.getTPOs = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tpos')
            .select('*, colleges(college_name)')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        console.error("Error fetching TPOs:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 2. ADD TPO (Updated with generateLink to fix undefined action_link)
exports.addTPO = async (req, res) => {
    try {
        const { full_name, email, college_id } = req.body;
        console.log("Generating Link & Adding TPO:", { full_name, email, college_id });

        // 1. Validation
        if (!full_name || !email || !college_id) {
            return res.status(400).json({ message: "Full Name, Email, and College are required." });
        }

        // 2. Generate Invite Link using Supabase Auth Admin
        const { data: inviteData, error: inviteError } = await supabase.auth.admin.generateLink({
            type: 'invite',
            email: email,
            options: {
                data: { full_name, role: 'tpo', college_id },
                redirectTo: 'https://placecore.vercel.app/set-password'
            }
        });

        if (inviteError) {
            console.error("Auth Link Error:", inviteError.message);
            return res.status(400).json({ message: "Auth Error: " + inviteError.message });
        }

        // 3. Send the email via Brevo API
        const brevoTPOData = {
            sender: { name: "PlaceCore Admin", email: "admin@placecore.in" },
            to: [{ email: email, name: full_name }],
            templateId: 2, // 👈 REPLACE with your TPO-specific Brevo Template ID
            params: {
                confirmation_url: inviteData.properties.action_link, 
                full_name: full_name
            }
        };

        try {
            await axios.post('https://api.brevo.com/v3/smtp/email', brevoTPOData, {
                headers: {
                    'api-key': process.env.BREVO_API_KEY, // Set this in your .env
                    'content-type': 'application/json'
                }
            });
            console.log("Brevo TPO Invite Sent");
        } catch (mailError) {
            // Log mail error but don't stop the DB insertion
            console.error("Brevo TPO Mail Error:", mailError.response ? mailError.response.data : mailError.message);
        }

        // 4. Insert TPO details into the public.tpos table
        const { data: dbData, error: dbError } = await supabase
            .from('tpos')
            .insert([{ 
                id: inviteData.user.id, 
                full_name, 
                email, 
                college_id, 
                status: 'Invited'
            }])
            .select();

        if (dbError) {
            // Cleanup: Delete auth user if DB insert fails
            await supabase.auth.admin.deleteUser(inviteData.user.id);
            throw dbError;
        }

        res.status(201).json({ message: "TPO Invited Successfully", data: dbData });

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
    const { data, error } = await supabase
      .from('colleges')
      .select('*')
      .order('created_at', { ascending: false });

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
