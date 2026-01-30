import React, { useState, useEffect } from 'react'
import Navbar from './shared/Navbar'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Button } from './ui/button'
import { Contact, Mail, Pen, User } from 'lucide-react'
import { Badge } from './ui/badge'
import { Label } from './ui/label'
import AppliedJobTable from './AppliedJobTable'
import UpdateProfileDialog from './UpdateProfileDialog'
import { useSelector } from 'react-redux'
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'
import { useNavigate } from 'react-router-dom'

const Profile = () => {
    useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const { user } = useSelector(store => store.auth);
    const navigate = useNavigate();

    // Redirect if user is not logged in
    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    // Show loading if user data is not available
    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className='max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl my-5 p-8'>
                <div className='flex justify-between'>
                    <div className='flex items-center gap-4'>
                        <Avatar className="h-24 w-24">
                            <AvatarImage 
                                src={user?.profile?.profilePhoto} 
                                alt={user?.fullname} 
                            />
                            <AvatarFallback className="bg-blue-100 text-blue-600">
                                <User className="h-8 w-8" />
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <h1 className='font-medium text-xl'>{user?.fullname || 'User'}</h1>
                            <p className="text-gray-600">{user?.profile?.bio || 'No bio available'}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} className="text-right" variant="outline">
                        <Pen className="h-4 w-4 mr-2" />
                        Edit Profile
                    </Button>
                </div>
                <div className='my-5'>
                    <div className='flex items-center gap-3 my-2'>
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span>{user?.email}</span>
                    </div>
                    <div className='flex items-center gap-3 my-2'>
                        <Contact className="h-4 w-4 text-gray-500" />
                        <span>{user?.phoneNumber || 'No phone number'}</span>
                    </div>
                </div>
                {user?.role !== 'recruiter' && (
                    <>
                        <div className='my-5'>
                            <h2 className="font-semibold text-lg mb-3">Skills</h2>
                            <div className='flex items-center gap-2 flex-wrap'>
                                {
                                    user?.profile?.skills && user.profile.skills.length > 0 ? 
                                        user.profile.skills.map((item, index) => (
                                            <Badge key={index} variant="secondary">{item}</Badge>
                                        )) : 
                                        <span className="text-gray-500">No skills added yet</span>
                                }
                            </div>
                        </div>
                        <div className='grid w-full max-w-sm items-center gap-1.5'>
                            <Label className="text-md font-bold">Resume</Label>
                            {
                                user?.profile?.resume ? (
                                    <a 
                                        target='_blank' 
                                        rel="noopener noreferrer"
                                        href={user.profile.resume} 
                                        className='text-blue-500 w-full hover:underline cursor-pointer'
                                    >
                                        {user.profile.resumeOriginalName || 'Download Resume'}
                                    </a>
                                ) : (
                                    <span className="text-gray-500">No resume uploaded</span>
                                )
                            }
                        </div>
                    </>
                )}
            </div>
            {user?.role !== 'recruiter' && (
                <div className='max-w-4xl mx-auto bg-white rounded-2xl p-8 mb-8'>
                    <h2 className="font-bold text-lg mb-5">Applied Jobs</h2>
                    <AppliedJobTable />
                </div>
            )}
            <UpdateProfileDialog open={open} setOpen={setOpen}/>
        </div>
    )
}

export default Profile