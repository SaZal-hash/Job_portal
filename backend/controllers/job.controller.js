import { Job } from "../models/job.model.js";

// admin post krega job
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;
        const userId = req.id;

        if (!title || !description || !requirements || salary === undefined || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Required fields are missing.",
                success: false
            });
        };

        // Convert salary to a number and validate
        const salaryValue = Number(salary);
        if (isNaN(salaryValue) || salaryValue <= 0) {
            return res.status(400).json({
                message: "Please provide a valid salary amount.",
                success: false
            });
        }

        // Convert experience to a number
        let experienceLevel = Number(experience);
        
        // If conversion fails, try to map from string
        if (isNaN(experienceLevel)) {
            const experienceMap = {
                'entry': 0, '0': 0,
                'junior': 1, '1': 1,
                'mid': 2, '2': 2,
                'senior': 3, '3': 3,
                'lead': 4, '4': 4,
                'manager': 5, '5': 5,
                'director': 6, '6': 6,
                'executive': 7, '7': 7
            };
            experienceLevel = experienceMap[experience.toLowerCase()] ?? 0;
        }

        // Ensure experience level is within valid range
        if (isNaN(experienceLevel) || experienceLevel < 0 || experienceLevel > 7) {
            return res.status(400).json({
                message: "Invalid experience level provided. Must be between 0-7 or a valid level name.",
                success: false
            });
        }

        const job = await Job.create({
            title,
            description,
            requirements: Array.isArray(requirements) ? requirements : requirements.split(",").map(r => r.trim()),
            salary: salaryValue,
            location,
            jobType,
            experienceLevel,
            position: Number(position) || 0,
            company: companyId,
            created_by: userId
        });
        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });
    } catch (error) {
        console.log(error);
    }
}
// For job seekers
export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ]
        };
        const jobs = await Job.find(query).populate({
            path: "company"
        }).sort({ createdAt: -1 });
        if (!jobs) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
// For job seekers
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path:"applications"
        });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.log(error);
    }
}
// admin kitne job create kra hai abhi tk
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const jobs = await Job.find({ created_by: adminId }).populate({
            path:'company',
            createdAt:-1
        });
        if (!jobs) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
