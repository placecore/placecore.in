const supabase = require('../config/supabaseAdmin');

// 1. Create Notice (TPO Only) and update notice
exports.createNotice = async (req, res) => {
    try {
        const { id, title, content, is_pinned } = req.body; // Agar ID hai toh Update, nahi toh Create
        const college_id = req.user.college_id;
        const user_id = req.user.id;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and Content are required." });
        }

        const noticeData = {
            title,
            content,
            is_pinned: is_pinned || false,
            college_id,
            created_by: user_id,
            updated_at: new Date()
        };

        let result;

        if (id) {
            // --- UPDATE LOGIC ---
            const { data, error } = await supabase
                .from('notices')
                .update(noticeData)
                .eq('id', id)
                .eq('college_id', college_id) // Security: Apne hi college ka edit kar sake
                .select();

            if (error) throw error;
            if (data.length === 0) return res.status(404).json({ message: "Notice not found or unauthorized." });
            result = { message: "Notice updated successfully!", data: data[0] };
        } else {
            const { data, error } = await supabase
                .from('notices')
                .insert([noticeData])
                .select();

            if (error) throw error;

            // Query total recipient count
            const { count: studentCount } = await supabase
                .from('students')
                .select('id', { count: 'exact', head: true })
                .eq('college_id', college_id);

            const recipientCount = studentCount || 0;
            const warningMessage = recipientCount === 0 
                ? "Broadcast created, but 0 eligible students matched your college roster." 
                : null;

            result = { 
                message: "Notice created successfully!", 
                data: data ? data[0] : null,
                recipient_count: recipientCount,
                warning: warningMessage
            };
        }

        res.status(200).json(result);

    } catch (error) {
        console.error("Save Notice Error:", error.message);
        res.status(500).json({ message: "Error saving notice", error: error.message });
    }
};

// 2. Get All Notices (For Student & TPO)
exports.getNotices = async (req, res) => {
    try {
        const college_id = req.user.college_id;

        const { data, error } = await supabase
            .from('notices')
            .select('*')
            .eq('college_id', college_id)
            .order('is_pinned', { ascending: false }) // Pinned notices sabse upar
            .order('created_at', { ascending: false }); // Phir naye notices

        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Delete Notice (TPO Only) 
exports.deleteNotice = async (req, res) => {
    try {
        const { id } = req.params; // URL se Notice ID lena
        const college_id = req.user.college_id; // Token se TPO ki College ID

        // Delete operation with security check
        const { data, error } = await supabase
            .from('notices')
            .delete()
            .eq('id', id)
            .eq('college_id', college_id) // 👈 Sirf apne hi college ka notice delete kar sake
            .select();

        if (error) throw error;

        // Agar data empty hai, matlab notice exist nahi karta ya delete unauthorized tha
        if (data.length === 0) {
            return res.status(404).json({ 
                message: "Notice not found or you are not authorized to delete it." 
            });
        }

        res.status(200).json({ 
            message: "Notice deleted successfully!", 
            deleted_notice: data[0] 
        });

    } catch (error) {
        console.error("Delete Notice Error:", error.message);
        res.status(500).json({ 
            message: "Internal Server Error", 
            error: error.message 
        });
    }
};