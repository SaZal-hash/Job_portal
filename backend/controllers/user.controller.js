import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;
         
        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        let cloudResponse;
        if(req.file){
  const file = req.file;
        const fileUri = getDataUri(file);
         cloudResponse = await cloudinary.uploader.upload(fileUri.content);
        }
      

        // Check if email or phone number already exists
        const existingUser = await User.findOne({ 
            $or: [
                { email },
                { phoneNumber }
            ]
        });
        
        if (existingUser) {
            if (existingUser.email === email) {
                return res.status(400).json({
                    message: "Email already in use.",
                    success: false,
                });
            }
            if (existingUser.phoneNumber === phoneNumber) {
                return res.status(400).json({
                    message: "Phone number already in use.",
                    success: false,
                });
            }
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            fullname,
            email,
            phoneNumber,
            password: hashedPassword,
            role,
            // profile:{
            //     profilePhoto:cloudResponse.secure_url,
            // }
        });

        return res.status(201).json({
            message: "Account created successfully.",
            success: true
        });
    } catch (error) {
        console.log(error);
    }
}
export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        };
        // check role is correct or not
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        };

        const tokenData = {
            userId: user._id
        }
        const token = await jwt.sign(tokenData, process.env.JWT_SECRET, { expiresIn: '1d' });

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpsOnly: true, sameSite: 'strict' }).json({
            message: `Welcome back ${user.fullname}`,
            user,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "", { maxAge: 0 }).json({
            message: "Logged out successfully.",
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const uploadResume = async (req, res) => {
    try {
        const userId = req.id;
        const file = req.file;
        
        if (!file) {
            return res.status(400).json({
                message: "Please upload a resume file",
                success: false
            });
        }

        const fileUri = getDataUri(file);
        // Get file extension
        const fileExt = file.originalname.split('.').pop().toLowerCase();
        
        // Map common resume extensions to content types
        const contentTypes = {
            'pdf': 'application/pdf',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'txt': 'text/plain',
            'rtf': 'application/rtf'
        };
        
        // Configure upload options
        const uploadOptions = {
            resource_type: 'raw',
            folder: 'resumes',
            public_id: `resume_${userId}_${Date.now()}`,
            type: 'upload',
            context: `filename=${file.originalname}|content_type=${contentTypes[fileExt] || 'application/octet-stream'}`,
            format: fileExt,
            transformation: [
                { flags: 'attachment' }
            ]
        };
        
        // Upload to Cloudinary
        const cloudResponse = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload(fileUri.content, uploadOptions, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });

        // Store both secure URL and public ID for better management
        await User.findByIdAndUpdate(userId, {
            'profile.resume': cloudResponse.secure_url,
            'profile.resumePublicId': cloudResponse.public_id,
            'profile.resumeOriginalName': file.originalname,
            'profile.resumeContentType': contentTypes[fileExt] || 'application/octet-stream'
        });

        return res.status(200).json({
            message: "Resume uploaded successfully",
            success: true,
            resumeUrl: cloudResponse.secure_url
        });
    } catch (error) {
        console.error('Error uploading resume:', error);
        return res.status(500).json({
            message: "Error uploading resume",
            success: false,
            error: error.message
        });
    }
};

export const getResume = async (req, res) => {
    try {
        const userId = req.query.userId || req.id; // Allow fetching other users' resumes if authorized
        const user = await User.findById(userId).select('profile.resume profile.resumeOriginalName profile.resumeContentType');
        
        if (!user || !user.profile?.resume) {
            return res.status(404).json({
                message: "Resume not found",
                success: false
            });
        }

        // Get the file extension from the original filename
        const fileExt = user.profile.resumeOriginalName?.split('.').pop()?.toLowerCase() || 'pdf';
        
        // Set appropriate headers for file download
        res.set({
            'Content-Type': user.profile.resumeContentType || 'application/octet-stream',
            'Content-Disposition': `attachment; filename="resume.${fileExt}"`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });

        // Use axios to stream the file
        const axios = require('axios');
        const response = await axios({
            method: 'GET',
            url: user.profile.resume,
            responseType: 'stream'
        });

        // Set the content length for proper download progress
        res.set('Content-Length', response.headers['content-length']);
        
        // Pipe the file stream to the response
        response.data.pipe(res);
        
        return; // Prevent any additional responses
    } catch (error) {
        console.error('Error getting resume:', error);
        return res.status(500).json({
            message: "Error retrieving resume",
            success: false,
            error: error.message
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills } = req.body;
        
        const file = req.file;
        // cloudinary ayega idhar
        const fileUri = getDataUri(file);
        const cloudResponse = await cloudinary.uploader.upload(fileUri.content);



        let skillsArray;
        if(skills){
            skillsArray = skills.split(",");
        }
        const userId = req.id; // middleware authenticationc
        let user = await User.findById(userId);

        if (!user) {
            return res.status(400).json({
                message: "User not found.",
                success: false
            })
        }

        // Check if phone number is being updated and if it's already in use by another user
        if (phoneNumber && phoneNumber !== user.phoneNumber) {
            const existingUser = await User.findOne({ 
                _id: { $ne: userId }, // Exclude current user from the check
                phoneNumber 
            });
            
            if (existingUser) {
                return res.status(400).json({
                    message: "Phone number already in use by another account.",
                    success: false
                });
            }
            
            // Update the phone number since it's changed and available
            user.phoneNumber = phoneNumber;
        }
        // updating data
        if(fullname) user.fullname = fullname
        if(email) user.email = email
        if(phoneNumber)  user.phoneNumber = phoneNumber
        if(bio) user.profile.bio = bio
        if(skills) user.profile.skills = skillsArray
      
        // resume comes later here...
        if(cloudResponse){
            user.profile.resume = cloudResponse.secure_url // save the cloudinary url
            user.profile.resumeOriginalName = file.originalname // Save the original file name
        }


        await user.save();

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        return res.status(200).json({
            message:"Profile updated successfully.",
            user,
            success:true
        })
    } catch (error) {
        console.log(error);
    }
}