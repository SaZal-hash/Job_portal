import mongoose from "mongoose";

const interviewDetailsSchema = new mongoose.Schema({
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    location: {
        type: String
    },
    meetingLink: {
        type: String
    },
    additionalNotes: {
        type: String
    }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
    job:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    applicant:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status:{
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    interviewDetails: interviewDetailsSchema
}, { timestamps: true });

export const Application = mongoose.model("Application", applicationSchema);