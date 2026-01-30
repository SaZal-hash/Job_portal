import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phoneNumber: {
        type: Number,
        required: true,
        unique: true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:['jobseeker','recruiter','admin'],
        required:true
    },
    profile:{
        bio: { type: String },
        skills: [{ type: String }],
        resume: { 
            type: String,
            default: null
        }, // URL to resume file
        resumePublicId: { 
            type: String,
            default: null
        }, // Cloudinary public ID
        resumeOriginalName: { 
            type: String,
            default: null
        }, // Original filename
        resumeContentType: {
            type: String,
            default: 'application/octet-stream'
        }, // MIME type
        company: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Company',
            default: null
        },
        profilePhoto: {
            type: String,
            default: ""
        },
        resumeUpdatedAt: {
            type: Date,
            default: null
        }
    },
},{timestamps:true});
export const User = mongoose.model('User', userSchema);