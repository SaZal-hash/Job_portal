import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { Notification } from "../models/notification.js";
import { sendApplicationStatusUpdate } from "../utils/smsService.js";
import { User } from "../models/user.model.js";

export const applyJob = async (req, res) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;
        
        if (!jobId) {
            return res.status(400).json({
                message: "Job id is required.",
                success: false
            });
        }

        // Check if user has uploaded a resume
        const user = await User.findById(userId).select('profile.resume');
        if (!user?.profile?.resume) {
            return res.status(400).json({
                message: "Please upload your resume before applying for jobs",
                success: false
            });
        }
        
        // Check if the user has already applied for the job
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job",
                success: false
            });
        }

        // Check if the job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // Create a new application
        const newApplication = await Application.create({
            job: jobId,
            applicant: userId,
            resume: user.profile.resume,
            status: 'pending',
            appliedAt: new Date()
        });

        // Add application to job
        job.applications.push(newApplication._id);
        await job.save();

        return res.status(201).json({
            message: "Job applied successfully.",
            success: true,
            application: {
                id: newApplication._id,
                status: 'pending',
                appliedAt: newApplication.appliedAt
            }
        });
    } catch (error) {
        console.log(error);
    }
};
export const getAppliedJobs = async (req,res) => {
    try {
        const userId = req.id;
        const application = await Application.find({applicant:userId}).sort({createdAt:-1}).populate({
            path:'job',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'company',
                options:{sort:{createdAt:-1}},
            }
        });
        if(!application){
            return res.status(404).json({
                message:"No Applications",
                success:false
            })
        };
        return res.status(200).json({
            application,
            success:true
        })
    } catch (error) {
        console.log(error);
    }
}
// admin dekhega kitna user ne apply kiya hai
export const getApplicants = async (req,res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path:'applications',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'applicant'
            }
        });
        if(!job){
            return res.status(404).json({
                message:'Job not found.',
                success:false
            })
        };
        return res.status(200).json({
            job, 
            succees:true
        });
    } catch (error) {
        console.log(error);
    }
}
export const updateStatus = async (req,res) => {
    try {
        const { status, message, interviewDetails } = req.body;
        const applicationId = req.params.id;
        if(!status){
            return res.status(400).json({
                message:'status is required',
                success:false
            })
        };

        // find the application by applicantion id and populate necessary fields
        const application = await Application.findOne({_id:applicationId})
            .populate({
                path: 'job',
                select: 'title company',
                populate: {
                    path: 'company',
                    select: 'name'
                }
            })
            .populate('applicant', 'fullname email');

        if(!application){
            return res.status(404).json({
                message:"Application not found.",
                success:false
            })
        };

        // update the status and interview details if provided
        application.status = status.toLowerCase();
        if (status.toLowerCase() === 'accepted' && interviewDetails) {
            application.interviewDetails = {
                date: interviewDetails.date,
                time: interviewDetails.time,
                location: interviewDetails.location,
                meetingLink: interviewDetails.meetingLink,
                additionalNotes: interviewDetails.additionalNotes
            };
        }
        await application.save();

        // Get applicant's phone number for SMS notification
        const applicant = await User.findById(application.applicant._id).select('phoneNumber');
        const companyName = application.job.company?.name || 'the company';
        const jobTitle = application.job?.title || 'the position';
        
        // Create notification message
        let notificationMessage = message;
        if (!notificationMessage) {
            if (status.toLowerCase() === 'accepted') {
                let interviewInfo = '';
                if (application.interviewDetails) {
                    const { date, time, location, meetingLink, additionalNotes } = application.interviewDetails;
                    interviewInfo = `\n\nInterview Details from ${companyName}:\nDate: ${date}\nTime: ${time}\n`;
                    if (location) interviewInfo += `Location: ${location}\n`;
                    if (meetingLink) interviewInfo += `Meeting Link: ${meetingLink}\n`;
                    if (additionalNotes) interviewInfo += `\nAdditional Notes:\n${additionalNotes}\n`;
                }
                notificationMessage = `Congratulations! Your application for ${jobTitle} at ${companyName} has been accepted.${interviewInfo}`;
            } else if (status.toLowerCase() === 'rejected') {
                notificationMessage = `We regret to inform you that your application for ${jobTitle} at ${companyName} was not selected at this time.`;
            } else if (status.toLowerCase() === 'pending') {
                notificationMessage = `Your application status for ${jobTitle} at ${companyName} has been updated to pending.`;
            }
        }
        
        // Send SMS notification if phone number is available
        if (applicant && applicant.phoneNumber) {
            try {
                await sendApplicationStatusUpdate(
                    applicant.phoneNumber,
                    status,
                    { jobTitle, companyName },
                    application.interviewDetails
                );
                console.log('SMS notification sent successfully');
            } catch (smsError) {
                console.error('Error sending SMS notification:', smsError);
                // Don't fail the request if SMS fails, just log the error
            }
        }

        if (notificationMessage && application.applicant && application.applicant._id) {
            try {
                const notification = await Notification.create({
                    recipient: application.applicant._id,
                    message: notificationMessage,
                    type: status.toLowerCase() === 'accepted' ? 'INTERVIEW' : 'REJECTION',
                    jobApplication: applicationId
                });

                return res.status(200).json({
                    message: "Status and notification updated successfully.",
                    success: true,
                    notification,
                    application
                });

            } catch (error) {
                console.error('Error creating notification:', error);
                return res.status(200).json({
                    message: "Status updated but notification creation failed.",
                    success: true,
                    error: error.message,
                    application
                });
            }
        }

        return res.status(200).json({
            message: "Status updated successfully.",
            success: true,
            application
        });

    } catch (error) {
        console.error('Error in updateStatus:', error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        });
    }
}