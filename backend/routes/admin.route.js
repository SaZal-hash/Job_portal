import express from "express";
import { 
    adminLogin, 
    getStats, 
    getAllUsers, 
    updateUserStatus, 
    deleteUser,
    getAllJobs,
    updateJobStatus,
    deleteJob,
    getAllCompanies,
    updateCompanyStatus,
    deleteCompany,
    getAllApplications,
    updateApplicationStatus,
    deleteApplication
} from "../controllers/admin.controller.js";
import isAdminAuthenticated from "../middlewares/isAdminAuthenticated.js";

const router = express.Router();

// Admin authentication
router.route("/login").post(adminLogin);

// Dashboard stats
router.route("/stats").get(isAdminAuthenticated, getStats);

// User management
router.route("/users").get(isAdminAuthenticated, getAllUsers);
router.route("/users/:userId/status").patch(isAdminAuthenticated, updateUserStatus);
router.route("/users/:userId").delete(isAdminAuthenticated, deleteUser);

// Job management
router.route("/jobs").get(isAdminAuthenticated, getAllJobs);
router.route("/jobs/:jobId/status").patch(isAdminAuthenticated, updateJobStatus);
router.route("/jobs/:jobId").delete(isAdminAuthenticated, deleteJob);

// Company management
router.route("/companies").get(isAdminAuthenticated, getAllCompanies);
router.route("/companies/:companyId/status").patch(isAdminAuthenticated, updateCompanyStatus);
router.route("/companies/:companyId").delete(isAdminAuthenticated, deleteCompany);

// Application management
router.route("/applications").get(isAdminAuthenticated, getAllApplications);
router.route("/applications/:applicationId/status").patch(isAdminAuthenticated, updateApplicationStatus);
router.route("/applications/:applicationId").delete(isAdminAuthenticated, deleteApplication);

export default router; 