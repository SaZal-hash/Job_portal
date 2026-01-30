import React, { useEffect, useState } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { APPLICATION_API_END_POINT, JOB_API_END_POINT } from '@/utils/constant';
import { setSingleJob } from '@/redux/jobSlice';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Avatar, AvatarImage } from './ui/avatar';
import Navbar from './shared/Navbar';
import { getExperienceLevel } from '@/utils/experienceLevels';

const JobDescription = () => {
    const { singleJob } = useSelector(store => store.job);
    const { user } = useSelector(store => store.auth);
    const isIntiallyApplied = singleJob?.applications?.some(application => application.applicant === user?._id) || false;
    const [isApplied, setIsApplied] = useState(isIntiallyApplied);

    const params = useParams();
    const jobId = params.id;
    const dispatch = useDispatch();

    const applyJobHandler = async () => {
        try {
            const res = await axios.get(`${APPLICATION_API_END_POINT}/apply/${jobId}`, { withCredentials: true });

            if (res.data.success) {
                setIsApplied(true); // Update the local state
                const updatedSingleJob = { ...singleJob, applications: [...singleJob.applications, { applicant: user?._id }] }
                dispatch(setSingleJob(updatedSingleJob)); // helps us to real time UI update
                toast.success(res.data.message);

            }
        } catch (error) {
            console.log(error);
            toast.error(error.response.data.message);
        }
    }

    useEffect(() => {
        const fetchSingleJob = async () => {
            try {
                const res = await axios.get(`${JOB_API_END_POINT}/get/${jobId}`, { withCredentials: true });
                if (res.data.success) {
                    dispatch(setSingleJob(res.data.job));
                    setIsApplied(res.data.job.applications.some(application => application.applicant === user?._id)) // Ensure the state is in sync with fetched data
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchSingleJob();
    }, [jobId, dispatch, user?._id]);

    return (
        <>
     <Navbar />
        <div className='max-w-7xl mx-auto my-10 p-6 bg-white rounded-lg shadow-lg'>
            <div className='flex items-center justify-between mb-8'>
                <div>
                    <h1 className='font-bold text-3xl text-gray-900'>{singleJob?.title}</h1>
                  
                </div>
                <Button
                    onClick={isApplied ? null : applyJobHandler}
                    disabled={isApplied}
                    className={`rounded-lg text-white font-semibold py-2 px-6 transition-all duration-300 ${isApplied ? 'bg-gray-600 cursor-not-allowed' : 'bg-[#7209b7] hover:bg-[#5f32ad] hover:shadow-lg'}`}>
                    {isApplied ? 'Already Applied' : 'Apply Now'}
                </Button>
            </div>

            <div className='border-b-2 border-b-gray-200 pb-4 mb-6 text-justify'>
                <h1 className='font-semibold text-2xl text-gray-800 '>Job Description</h1>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Role</h1>
                    <p className='text-gray-600'>{singleJob?.title}</p>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Location</h1>
                    <p className='text-gray-600'>{singleJob?.location}</p>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Job Type</h1>
                    <p className='text-gray-600 capitalize'>{singleJob?.jobType?.toLowerCase()}</p>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Experience Level</h1>
                    <div className='space-y-1'>
                        <p className='text-gray-600 font-medium'>{getExperienceLevel(singleJob?.experienceLevel).label}</p>
                        <p className='text-sm text-gray-500'>{getExperienceLevel(singleJob?.experienceLevel).description}</p>
                    </div>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Salary</h1>
                    <p className='text-gray-600'>
                        {singleJob?.salary ? `NRS ${singleJob.salary.toLocaleString()}/year` : 'Negotiable'}
                    </p>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Posted Date</h1>
                    <p className='text-gray-600'>
                        {singleJob?.createdAt ? new Date(singleJob.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        }) : 'N/A'}
                    </p>
                </div>
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm col-span-full'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Job Description</h1>
                    <p className='text-gray-600 whitespace-pre-line'>{singleJob?.description}</p>
                </div>
                {singleJob?.requirements?.length > 0 && (
                    <div className='bg-gray-50 p-6 rounded-lg shadow-sm col-span-full'>
                        <h1 className='font-bold text-lg text-gray-700 mb-2'>Requirements</h1>
                        <p className='text-gray-600'>
                            {singleJob.requirements
                                .map(req => {
                                    // Capitalize first letter of each requirement
                                    const trimmed = req.trim();
                                    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
                                })
                                .join('. ')
                                .replace(/\.\s*\./g, '.') // Remove double periods
                                .replace(/\.(?!\s|$)/g, ',') + // Replace middle periods with commas
                                (singleJob.requirements[0]?.endsWith('.') ? '' : '.') // Ensure it ends with a period
                            }
                        </p>
                    </div>
                )}
                <div className='bg-gray-50 p-6 rounded-lg shadow-sm'>
                    <h1 className='font-bold text-lg text-gray-700 mb-2'>Total Applicants</h1>
                    <p className='text-gray-600'>{singleJob?.applications?.length || 0}</p>
                </div>
            </div>
        </div>
        </>
    )
}

export default JobDescription;