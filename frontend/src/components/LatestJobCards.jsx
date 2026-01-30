import React from 'react';
import { Badge } from './ui/badge';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarImage } from './ui/avatar';

const LatestJobCards = ({ job }) => {
    const navigate = useNavigate();

    return (
        <div
            onClick={() => navigate(`/description/${job._id}`)}
            className='p-6 rounded-lg bg-white border border-gray-100 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg'
        >
            {/* Company Info */}
            <div className='flex items-center gap-4'>
                <Avatar className='h-12 w-12'>
                    <AvatarImage src={job?.company?.logo} alt={job?.company?.name} />
                </Avatar>
                <div>
                    <h1 className='font-semibold text-lg text-gray-900'>{job?.company?.name}</h1>
                    <p className='text-sm text-gray-500'>{job?.company?.location}</p>
                </div>
            </div>

            {/* Job Title and Description */}
            <div className='mt-4'>
                <h1 className='font-bold text-xl text-gray-900'>{job?.title}</h1>
                <p className='text-sm text-gray-600 mt-2 line-clamp-2'>{job?.description}</p>
            </div>

            {/* Job Details */}
            <div className='flex items-center gap-2 mt-4'>
                <Badge className={'text-blue-700 font-bold'} variant="ghost">{job?.position} Positions</Badge>
                <Badge className={'text-[#F83002] font-bold'} variant="ghost">{job?.jobType}</Badge>
                <Badge className={'text-[#7209b7] font-bold'} variant="ghost">Salary: {job?.salary}</Badge>
                
            </div>
           
        </div>
    );
};

export default LatestJobCards;