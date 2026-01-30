import twilio from 'twilio';

// Initialize Twilio client with environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

/**
 * Send an SMS notification to the applicant
 * @param {string} to - Recipient's phone number (E.164 format: +1234567890)
 * @param {string} message - The message to send
 * @returns {Promise<Object>} - Twilio message object
 */
export const sendSMS = async (to, message) => {
    try {
        // Input validation
        if (!to) {
            throw new Error('Recipient phone number is required');
        }

        // Ensure to is a string
        const phoneNumber = String(to).trim();
        
        // Validate phone number format (basic validation)
        if (!/^\+?[0-9\s\-()]+$/.test(phoneNumber)) {
            throw new Error('Invalid phone number format');
        }

        // Format phone number if needed (ensure it starts with + and country code)
        let formattedTo = phoneNumber;
        if (!phoneNumber.startsWith('+')) {
            // Default to India country code if no country code is provided
            formattedTo = `+91${phoneNumber.replace(/^0+/, '')}`; // Remove leading zeros if any
        }
        
        // Ensure the message is a string
        const smsBody = String(message || '');
        if (!smsBody.trim()) {
            throw new Error('Message cannot be empty');
        }
        
        // Send the SMS
        const sms = await client.messages.create({
            body: smsBody,
            from: twilioPhoneNumber,
            to: formattedTo
        });
        
        console.log('SMS sent successfully to', formattedTo, 'SID:', sms.sid);
        return { 
            success: true, 
            sid: sms.sid,
            to: formattedTo
        };
    } catch (error) {
        console.error('Error sending SMS:', error.message);
        console.error('Error details:', {
            to: typeof to === 'string' ? to : '[Not a string]',
            toType: typeof to,
            message: message ? (typeof message === 'string' ? message.substring(0, 50) + '...' : '[Not a string]') : '[Empty]',
            messageType: message ? typeof message : 'undefined'
        });
        return { 
            success: false, 
            error: error.message,
            code: error.code,
            details: {
                inputTo: to,
                inputToType: typeof to,
                inputMessage: message,
                inputMessageType: typeof message
            }
        };
    }
};

/**
 * Send application status update notification via SMS
 * @param {string} phoneNumber - Applicant's phone number
 * @param {string} status - Application status ('accepted' or 'rejected')
 * @param {Object} details - Additional details for the notification
 * @param {string} details.jobTitle - Title of the job applied for
 * @param {string} details.companyName - Name of the company
 * @param {Object} [interviewDetails] - Interview details (required if status is 'accepted')
 * @returns {Promise<Object>} - Result of the SMS sending operation
 */
export const sendApplicationStatusUpdate = async (phoneNumber, status, { jobTitle = 'the position', companyName = 'our company' } = {}, interviewDetails = null) => {
    try {
        // Input validation
        if (!phoneNumber) {
            throw new Error('Phone number is required for sending status update');
        }

        // Ensure status is a string
        const statusStr = String(status || '').toLowerCase();
        
        // Build the message based on status
        let message = '';
        
        if (statusStr === 'accepted') {
            message = `Congratulations! Your application for ${jobTitle || 'the position'} at ${companyName || 'our company'} has been accepted.`;
            
            // Add interview details if provided
            if (interviewDetails && typeof interviewDetails === 'object') {
                const details = [];
                if (interviewDetails.date) details.push(`Date: ${interviewDetails.date}`);
                if (interviewDetails.time) details.push(`Time: ${interviewDetails.time}`);
                if (interviewDetails.location) details.push(`Location: ${interviewDetails.location}`);
                if (interviewDetails.meetingLink) details.push(`Meeting Link: ${interviewDetails.meetingLink}`);
                
                if (details.length > 0) {
                    message += '\n\nInterview Details:\n' + details.join('\n');
                }
                
                if (interviewDetails.additionalNotes) {
                    message += `\n\nNotes: ${interviewDetails.additionalNotes}`;
                }
            }
        } else if (statusStr === 'rejected') {
            message = `Thank you for applying to ${companyName || 'our company'} for the ${jobTitle || 'position'}. We regret to inform you that your application was not selected at this time.`;
        } else {
            message = `Your application status for ${jobTitle || 'the position'} at ${companyName || 'our company'} has been updated to: ${status}`;
        }
        
        // Send the SMS
        const result = await sendSMS(phoneNumber, message);
        
        if (!result.success) {
            console.error('Failed to send application status update:', result.error);
        }
        
        return result;
    } catch (error) {
        console.error('Error in sendApplicationStatusUpdate:', error);
        return {
            success: false,
            error: error.message,
            code: error.code || 'SEND_UPDATE_ERROR'
        };
    }
};
