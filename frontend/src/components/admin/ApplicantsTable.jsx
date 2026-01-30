import React, { useState } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { MoreHorizontal } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import { APPLICATION_API_END_POINT } from '@/utils/constant';
import axios from 'axios';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

const shortlistingStatus = ["Accepted", "Rejected"];

const ApplicantsTable = () => {
    const { applicants } = useSelector(store => store.application);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedApplicationId, setSelectedApplicationId] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [interviewDetails, setInterviewDetails] = useState({
        date: '',
        time: '',
        location: '',
        meetingLink: '',
        additionalNotes: ''
    });

    const openStatusDialog = (status, id) => {
        setSelectedStatus(status);
        setSelectedApplicationId(id);
        // Set default message based on status
        if (status.toLowerCase() === 'accepted') {
            setMessage('Congratulations! You have been selected for an interview.');
            // Reset interview details
            setInterviewDetails({
                date: '',
                time: '',
                location: '',
                meetingLink: '',
                additionalNotes: ''
            });
        } else {
            setMessage('Thank you for your interest. Unfortunately, we have decided to move forward with other candidates.');
            setInterviewDetails(null);
        }
        setIsDialogOpen(true);
    };

    const handleInterviewDetailsChange = (e) => {
        const { name, value } = e.target;
        setInterviewDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const statusHandler = async () => {
        try {
            setLoading(true);
            const payload = {
                status: selectedStatus,
                message: message
            };

            // Add interview details if accepting
            if (selectedStatus.toLowerCase() === 'accepted' && interviewDetails) {
                payload.interviewDetails = interviewDetails;
            }

            const res = await axios.post(
                `${APPLICATION_API_END_POINT}/status/${selectedApplicationId}/update`,
                payload,
                { withCredentials: true }
            );
            
            if (res.data.success) {
                toast.success(res.data.message);
                setIsDialogOpen(false);
                setMessage('');
                setSelectedApplicationId(null);
                setSelectedStatus('');
                setInterviewDetails(null);
                
                // Refresh the applicants list
                window.location.reload();
            }
        } catch (error) {
            console.error('Error updating status:', error.response?.data || error);
            toast.error(error.response?.data?.message || 'Error updating status');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Table>
                <TableCaption>A list of your recent applied users</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>FullName</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Resume</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {
                        applicants && applicants?.applications?.map((item) => (
                            <tr key={item._id}>
                                <TableCell>{item?.applicant?.fullname}</TableCell>
                                <TableCell>{item?.applicant?.email}</TableCell>
                                <TableCell>{item?.applicant?.phoneNumber}</TableCell>
                                <TableCell>
                                    {
                                        item.applicant?.profile?.resume ? 
                                            <a className="text-blue-600 cursor-pointer" 
                                               href={item?.applicant?.profile?.resume} 
                                               target="_blank" 
                                               rel="noopener noreferrer">
                                                {item?.applicant?.profile?.resumeOriginalName}
                                            </a> 
                                            : <span>NA</span>
                                    }
                                </TableCell>
                                <TableCell>{item?.applicant.createdAt.split("T")[0]}</TableCell>
                                <TableCell className="float-right cursor-pointer">
                                    <Popover>
                                        <PopoverTrigger>
                                            <MoreHorizontal />
                                        </PopoverTrigger>
                                        <PopoverContent className="w-32">
                                            {
                                                shortlistingStatus.map((status, index) => (
                                                    <div 
                                                        onClick={() => openStatusDialog(status, item?._id)} 
                                                        key={index} 
                                                        className='flex w-fit items-center my-2 cursor-pointer hover:text-blue-600'
                                                    >
                                                        <span>{status}</span>
                                                    </div>
                                                ))
                                            }
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </tr>
                        ))
                    }
                </TableBody>
            </Table>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{selectedStatus} Application</DialogTitle>
                        <DialogDescription>
                            {selectedStatus.toLowerCase() === 'accepted' 
                                ? 'Send interview details to the applicant' 
                                : 'Send a message to the applicant'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label>Message</Label>
                            <Textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Enter your message to the applicant..."
                                className="min-h-[60px]"
                            />
                        </div>

                        {selectedStatus.toLowerCase() === 'accepted' && (
                            <div className="space-y-4 border rounded-lg p-4">
                                <h4 className="font-medium">Interview Details</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Date</Label>
                                        <Input
                                            type="date"
                                            name="date"
                                            value={interviewDetails?.date || ''}
                                            onChange={handleInterviewDetailsChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Time</Label>
                                        <Input
                                            type="time"
                                            name="time"
                                            value={interviewDetails?.time || ''}
                                            onChange={handleInterviewDetailsChange}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Location (Optional)</Label>
                                    <Input
                                        type="text"
                                        name="location"
                                        placeholder="Enter interview location..."
                                        value={interviewDetails?.location || ''}
                                        onChange={handleInterviewDetailsChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Meeting Link (Optional)</Label>
                                    <Input
                                        type="url"
                                        name="meetingLink"
                                        placeholder="Enter virtual meeting link..."
                                        value={interviewDetails?.meetingLink || ''}
                                        onChange={handleInterviewDetailsChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Additional Notes (Optional)</Label>
                                    <Textarea
                                        name="additionalNotes"
                                        placeholder="Any additional information..."
                                        value={interviewDetails?.additionalNotes || ''}
                                        onChange={handleInterviewDetailsChange}
                                        className="min-h-[60px]"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={loading}>
                            Cancel
                        </Button>
                        <Button onClick={statusHandler} disabled={loading}>
                            {loading ? 'Sending...' : `Send and ${selectedStatus}`}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default ApplicantsTable