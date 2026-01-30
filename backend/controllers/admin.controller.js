import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { Application } from "../models/application.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Admin login
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
                success: false
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials",
                success: false
            });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
                success: false
            });
        }

        // Check if user is admin
        if (user.role !== 'admin') {
            return res.status(403).json({
                message: "Access denied. Admin privileges required.",
                success: false
            });
        }

        const tokenData = {
            userId: user._id,
            role: user.role
        };
        const token = jwt.sign(tokenData, process.env.JWT_SECRET, { expiresIn: '60d' });

        const adminUser = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            role: user.role
        };

        return res.status(200).json({
            message: "Admin login successful",
            user: adminUser,
            token,
            success: true
        });
    } catch (error) {
        console.error('Admin login error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get dashboard stats
export const getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalJobs = await Job.countDocuments();
        const totalCompanies = await Company.countDocuments();
        const totalApplications = await Application.countDocuments();

        return res.status(200).json({
            totalUsers,
            totalJobs,
            totalCompanies,
            totalApplications,
            success: true
        });
    } catch (error) {
        console.error('Get stats error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get all users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password').populate('profile');
        
        return res.status(200).json({
            users,
            success: true
        });
    } catch (error) {
        console.error('Get users error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Update user status
export const updateUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status } = req.body;

        if (!status || !['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                message: "Valid status is required",
                success: false
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { status },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "User status updated successfully",
            user,
            success: true
        });
    } catch (error) {
        console.error('Update user status error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Delete user
export const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findByIdAndDelete(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "User deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get all jobs
export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find({}).populate('company', 'name logo');
        
        return res.status(200).json({
            jobs,
            success: true
        });
    } catch (error) {
        console.error('Get jobs error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Update job status
export const updateJobStatus = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { status } = req.body;

        if (!status || !['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                message: "Valid status is required",
                success: false
            });
        }

        const job = await Job.findByIdAndUpdate(
            jobId,
            { status },
            { new: true }
        ).populate('company', 'name logo');

        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Job status updated successfully",
            job,
            success: true
        });
    } catch (error) {
        console.error('Update job status error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Delete job
export const deleteJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findByIdAndDelete(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Job deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete job error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get all companies
export const getAllCompanies = async (req, res) => {
    try {
        const companies = await Company.find({}).select('name industry location size status logo createdAt');
        
        return res.status(200).json({
            companies,
            success: true
        });
    } catch (error) {
        console.error('Get companies error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Update company status
export const updateCompanyStatus = async (req, res) => {
    try {
        const { companyId } = req.params;
        const { status } = req.body;

        if (!status || !['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                message: "Valid status is required",
                success: false
            });
        }

        const company = await Company.findByIdAndUpdate(
            companyId,
            { status },
            { new: true }
        );

        if (!company) {
            return res.status(404).json({
                message: "Company not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Company status updated successfully",
            company,
            success: true
        });
    } catch (error) {
        console.error('Update company status error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Delete company
export const deleteCompany = async (req, res) => {
    try {
        const { companyId } = req.params;

        const company = await Company.findByIdAndDelete(companyId);
        if (!company) {
            return res.status(404).json({
                message: "Company not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Company deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete company error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Get all applications
export const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find({})
            .populate('applicant', 'fullname email profile')
            .populate({
                path: 'job',
                populate: {
                    path: 'company',
                    select: 'name logo'
                }
            });
        
        return res.status(200).json({
            applications,
            success: true
        });
    } catch (error) {
        console.error('Get applications error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Update application status
export const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;

        if (!status || !['pending', 'accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: "Valid status is required",
                success: false
            });
        }

        const application = await Application.findByIdAndUpdate(
            applicationId,
            { status },
            { new: true }
        ).populate('applicant', 'fullname email')
         .populate({
            path: 'job',
            populate: {
                path: 'company',
                select: 'name'
            }
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Application status updated successfully",
            application,
            success: true
        });
    } catch (error) {
        console.error('Update application status error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};

// Delete application
export const deleteApplication = async (req, res) => {
    try {
        const { applicationId } = req.params;

        const application = await Application.findByIdAndDelete(applicationId);
        if (!application) {
            return res.status(404).json({
                message: "Application not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Application deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete application error:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}; 