import React, { useState } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Badge } from '../components/ui/badge'
import { useSelector } from 'react-redux'
import InterviewDetails from './InterviewDetails'
import { ChevronDown, ChevronUp } from 'lucide-react'

const AppliedJobTable = () => {
    const { allAppliedJobs } = useSelector(store => store.job);
    const [expandedRow, setExpandedRow] = useState(null);

    const toggleRow = (id) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    // Mobile view card component
    const MobileJobCard = ({ job }) => (
        <div 
            className="bg-white rounded-lg shadow-sm p-4 border mb-4 cursor-pointer"
            onClick={() => toggleRow(job._id)}
        >
            <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{job.job?.title}</h3>
                    <p className="text-sm text-gray-600">{job.job?.company?.name}</p>
                </div>
                <Badge 
                    className={`ml-2 ${
                        job?.status === "rejected" 
                            ? 'bg-red-400' 
                            : job.status === 'pending' 
                                ? 'bg-gray-400' 
                                : 'bg-green-400'
                    }`}
                >
                    {job.status.toUpperCase()}
                </Badge>
            </div>
            <p className="text-xs text-gray-500">{job?.createdAt?.split("T")[0]}</p>
            {expandedRow === job._id && job.status === 'accepted' && (
                <div className="mt-4">
                    <InterviewDetails application={job} />
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-4 max-w-[95vw] mx-auto">
            {/* Desktop view */}
            <div className="hidden md:block">
                <Table>
                    <TableCaption>A list of your applied jobs</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">Date</TableHead>
                            <TableHead>Job Role</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {!allAppliedJobs || allAppliedJobs.length <= 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">
                                    You haven't applied to any jobs yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            allAppliedJobs.map((appliedJob) => (
                                <React.Fragment key={appliedJob._id}>
                                    <TableRow 
                                        className={`cursor-pointer hover:bg-gray-50 ${
                                            appliedJob.status === 'accepted' ? 'bg-green-50 hover:bg-green-100' : ''
                                        }`}
                                        onClick={() => toggleRow(appliedJob._id)}
                                    >
                                        <TableCell className="font-medium">
                                            {appliedJob?.createdAt?.split("T")[0]}
                                        </TableCell>
                                        <TableCell>{appliedJob.job?.title}</TableCell>
                                        <TableCell>{appliedJob.job?.company?.name}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Badge 
                                                    className={`${
                                                        appliedJob?.status === "rejected" 
                                                            ? 'bg-red-400' 
                                                            : appliedJob.status === 'pending' 
                                                                ? 'bg-gray-400' 
                                                                : 'bg-green-400'
                                                    }`}
                                                >
                                                    {appliedJob.status.toUpperCase()}
                                                </Badge>
                                                {appliedJob.status === 'accepted' && (
                                                    expandedRow === appliedJob._id 
                                                        ? <ChevronUp className="h-4 w-4" /> 
                                                        : <ChevronDown className="h-4 w-4" />
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                    {expandedRow === appliedJob._id && appliedJob.status === 'accepted' && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="bg-gray-50 px-4">
                                                <div className="py-4">
                                                    <InterviewDetails application={appliedJob} />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile view */}
            <div className="md:hidden">
                <h2 className="text-sm text-gray-500 mb-4 text-center">A list of your applied jobs</h2>
                {!allAppliedJobs || allAppliedJobs.length <= 0 ? (
                    <div className="text-center text-gray-500 py-4">
                        You haven't applied to any jobs yet.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {allAppliedJobs.map((appliedJob) => (
                            <MobileJobCard key={appliedJob._id} job={appliedJob} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default AppliedJobTable