const supabase = require('../config/supabaseAdmin');

// 1. Get Drives
exports.getDrives = async (req, res) => {
    try {
        const { college_id } = req.user;
        const { status } = req.query; // Query param se status mangwayein (optional)

        const { data, error } = await supabase
            .from('placement_drives')
            .select('*')
            .eq('college_id', college_id)
            .order('drive_date', { ascending: true });

        if (error) throw error;

        const today = new Date();

        // 1. Pehle saari drives ko calculate karein
        let processedDrives = data.map(drive => {
            const driveDate = new Date(drive.drive_date);
            const deadline = new Date(drive.last_date);
            
            let currentStatus = "OPEN";

            if (today > driveDate) {
                currentStatus = "COMPLETED";
            } else if (today >= deadline && today <= driveDate) {
                currentStatus = "INTERVIEWING";
            } else if (today <= deadline) {
                currentStatus = "ACTIVE";
            }

            return { ...drive, calculated_status: currentStatus };
        });

        // 2. BACKEND FILTERING: Agar user ne koi specific status manga hai
        if (status) {
            processedDrives = processedDrives.filter(d => 
                d.calculated_status.toLowerCase() === status.toLowerCase()
            );
        }

        return res.status(200).json({
            success: true,
            count: processedDrives.length,
            drives: processedDrives
        });

    } catch (error) {
        return res.status(500).json({ message: "Error", error: error.message });
    }
};

// 2. Add Drive
exports.addDrive = async (req, res) => {
    try {
        // Destructuring with clear aliases
        const { id: tpoId, college_id } = req.user; 
        
        const {
            company_name,
            company_website,
            job_role,
            job_description,
            department,
            eligible_batch,
            eligible_courses,
            min_cgpa,
            registration_deadline,
            drive_date,
            work_locations,
            working_days,
            registration_link
        } = req.body;

        // 1. Enhanced Validation
        if (!company_name || !job_role || !registration_deadline || !registration_link) {
            return res.status(400).json({ message: "Essential drive details (Name, Role, Deadline, Link) are missing." });
        }

        // Optional: Ensure the deadline isn't already in the past
        if (new Date(registration_deadline) < new Date()) {
            return res.status(400).json({ message: "Registration deadline cannot be in the past." });
        }

        // 2. Insert into Supabase
        const { data, error } = await supabase
            .from('placement_drives')
            .insert([{
                college_id, 
                created_by: tpoId, // Fixed: Using tpoId from destructuring
                company_name,
                company_website,
                department,
                job_role,
                job_description,
                // Ensures these are stored as arrays even if passed as single strings
                eligible_batch: Array.isArray(eligible_batch) ? eligible_batch : [eligible_batch],
                eligible_courses: Array.isArray(eligible_courses) ? eligible_courses : [eligible_courses],
                min_cgpa: parseFloat(min_cgpa) || 0,
                registration_deadline,
                drive_date,
                work_locations,
                registration_link,
                working_days,
                status: 'Open'
            }])
            .select();

        if (error) {
            console.error("Supabase Insert Error:", error.message);
            return res.status(400).json({ message: "Database insertion failed.", error: error.message });
        }

        // 3. Success response
        return res.status(201).json({ 
            message: "Placement drive published to the institutional portal.", 
            drive: data[0] 
        });

    } catch (error) {
        console.error("Drive Creation Error:", error.message);
        return res.status(500).json({ message: "Internal server error while adding drive." });
    }
};

// 3. Delete Drive
exports.deleteDrive = async (req, res) => {
    console.log("1. Request received for deleteDrive");
    try {
        const { id } = req.params; // The Drive ID from the URL
        
        if (!req.user) {
            console.log("Error: req.user is undefined.");
            return res.status(401).json({ message: "User not authenticated" });
        }

        const { college_id } = req.user;
        console.log(`2. Attempting to delete Drive ID: ${id} for College: ${college_id}`);

        // We filter by both 'id' AND 'college_id' to prevent a TPO 
        // from deleting a drive belonging to another college.
        console.log("3. Sending delete request to Supabase...");
        const { data, error, status } = await supabase
            .from('placement_drives')
            .delete()
            .eq('id', id)
            .eq('college_id', college_id)
            .select(); // .select() allows us to see if a row was actually deleted

        if (error) {
            console.log("4. Supabase Delete Error:", error.message);
            return res.status(400).json({ message: "Failed to delete the drive.", error: error.message });
        }

        // If 'data' is empty, it means no drive was found with that ID for this college
        if (!data || data.length === 0) {
            console.log("4b. No matching drive found or unauthorized deletion.");
            return res.status(404).json({ message: "Drive not found or you don't have permission to delete it." });
        }

        console.log("5. Delete successful!");
        return res.status(200).json({
            success: true,
            message: "Placement drive has been successfully removed.",
            deleted_id: id
        });

    } catch (error) {
        console.error("CRITICAL DELETE ERROR:", error);
        return res.status(500).json({ message: "Internal server error while deleting drive.", error: error.message });
    }
};

// 1. GET: Drive ke saare applicants dekhna (with student details)
exports.getDriveApplicants = async (req, res) => {
    try {
        const { drive_id } = req.params;
        const college_id = req.user.college_id;

        const { data, error } = await supabase
            .from('applications')
            .select(`
                id,
                status,
                applied_at,
                students (
                    id,
                    full_name,
                    enrollment_number,
                    branch,
                    cgpa,
                    personal_email
                )
            `)
            .eq('drive_id', drive_id)
            .eq('college_id', college_id);

        if (error) throw error;

        res.status(200).json({ success: true, count: data.length, applicants: data });
    } catch (error) {
        res.status(500).json({ message: "Fetch failed", error: error.message });
    }
};

// 2. PATCH: Student ka status badalna (Shortlist, Select, etc.)
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { application_id, new_status } = req.body; 
        // new_status: 'SHORTLISTED', 'INTERVIEWED', 'SELECTED', 'REJECTED'
        
        const college_id = req.user.college_id;

        const { data, error } = await supabase
            .from('applications')
            .update({ status: new_status })
            .eq('id', application_id)
            .eq('college_id', college_id) // Security check
            .select();

        if (error) throw error;
        if (data.length === 0) return res.status(404).json({ message: "Application not found." });

        res.status(200).json({ 
            message: `Student status updated to ${new_status}`, 
            updated_data: data[0] 
        });
    } catch (error) {
        res.status(500).json({ message: "Update failed", error: error.message });
    }
};