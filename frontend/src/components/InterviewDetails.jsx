import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { CalendarDays, Clock, MapPin, Link as LinkIcon, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const InterviewDetails = ({ application }) => {
  if (!application?.interviewDetails || application.status !== 'accepted') {
    return null;
  }

  const { interviewDetails } = application;

  const formatDate = (dateString) => {
    try {
      return format(parseISO(dateString), 'MMMM d, yyyy');
    } catch (error) {
      return dateString;
    }
  };

  const formatTime = (timeString) => {
    try {
      const [hours, minutes] = timeString.split(':');
      const date = new Date();
      date.setHours(parseInt(hours, 10));
      date.setMinutes(parseInt(minutes, 10));
      return format(date, 'h:mm a');
    } catch (error) {
      return timeString;
    }
  };

  return (
    <Card className="w-full bg-white shadow-md mx-auto max-w-3xl">
      <CardHeader className="bg-green-50 p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg font-semibold text-green-700 break-words">
          Interview Details
        </CardTitle>
        <CardDescription className="text-sm break-words">
          For {application.job.title} at {application.job.company.name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-2">
            <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-gray-700 text-sm sm:text-base">Date</p>
              <p className="text-gray-600 text-sm sm:text-base break-words">
                {formatDate(interviewDetails.date)}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-gray-700 text-sm sm:text-base">Time</p>
              <p className="text-gray-600 text-sm sm:text-base">
                {formatTime(interviewDetails.time)}
              </p>
            </div>
          </div>
        </div>

        {interviewDetails.location && (
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-grow">
              <p className="font-medium text-gray-700 text-sm sm:text-base">Location</p>
              <p className="text-gray-600 text-sm sm:text-base break-words">
                {interviewDetails.location}
              </p>
            </div>
          </div>
        )}

        {interviewDetails.meetingLink && (
          <div className="flex items-start gap-2">
            <LinkIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-grow">
              <p className="font-medium text-gray-700 text-sm sm:text-base">Meeting Link</p>
              <a 
                href={interviewDetails.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 hover:underline break-all text-sm sm:text-base"
              >
                {interviewDetails.meetingLink}
              </a>
            </div>
          </div>
        )}

        {interviewDetails.additionalNotes && (
          <div className="flex items-start gap-2">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-grow">
              <p className="font-medium text-gray-700 text-sm sm:text-base">Additional Notes</p>
              <p className="text-gray-600 text-sm sm:text-base whitespace-pre-line break-words">
                {interviewDetails.additionalNotes}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InterviewDetails; 