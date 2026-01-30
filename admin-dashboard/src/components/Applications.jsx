import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchApplicationsStart, fetchApplicationsSuccess, fetchApplicationsFailure, updateApplicationStatus, deleteApplication } from '../redux/applicationSlice';
import { 
  Eye, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  FileText,
  Clock,
  UserCheck,
  UserX,
  Building,
  Calendar,
  Mail,
  X,
  FileIcon
} from 'lucide-react';
import axios from 'axios';
import Image from './ui/Image';

const Applications = () => {
  const dispatch = useDispatch();
  const { applications, loading, error } = useSelector((state) => state.applications);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [currentResume, setCurrentResume] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    dispatch(fetchApplicationsStart());
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:3001/api/v1/admin/applications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      dispatch(fetchApplicationsSuccess(response.data.applications));
    } catch (error) {
      dispatch(fetchApplicationsFailure(error.response?.data?.message || 'Failed to fetch applications'));
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`http://localhost:3001/api/v1/admin/applications/${applicationId}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      dispatch(updateApplicationStatus({ applicationId, status: newStatus }));
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        const token = localStorage.getItem('adminToken');
        await axios.delete(`http://localhost:3001/api/v1/admin/applications/${applicationId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        dispatch(deleteApplication(applicationId));
      } catch (error) {
        console.error('Error deleting application:', error);
      }
    }
  };

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setShowModal(true);
  };

  const handleViewResume = async (resumeUrl, userId) => {
    try {
      const token = localStorage.getItem('adminToken');
      // First, get the resume URL from the user's profile
      const userResponse = await axios.get(`http://localhost:3001/api/v1/users/${userId}`, {
        headers: { 
          Authorization: `Bearer ${token}`
        }
      });
      
      const resumeUrl = userResponse.data.user.profile?.resume;
      if (!resumeUrl) {
        throw new Error('No resume found for this user');
      }

      // Now fetch the resume using the direct URL with auth header
      const resumeResponse = await axios.get(resumeUrl, {
        responseType: 'blob',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      // Create a blob URL from the response
      const blob = new Blob([resumeResponse.data], { 
        type: resumeResponse.headers['content-type'] || 'application/pdf' 
      });
      
      const url = window.URL.createObjectURL(blob);
      setCurrentResume(url);
      setShowResumeModal(true);
      
    } catch (error) {
      console.error('Error fetching resume:', error);
      alert(error.response?.data?.message || 'Failed to load resume. Please try again.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'accepted':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-3 w-3" />;
      case 'accepted':
        return <UserCheck className="h-3 w-3" />;
      case 'rejected':
        return <UserX className="h-3 w-3" />;
      default:
        return <FileText className="h-3 w-3" />;
    }
  };

  // Filter applications based on search term and status
  const filteredApplications = applications.filter(application => {
    const matchesSearch = 
      application.applicant?.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.applicant?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.job?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.job?.company?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || application.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
          <div className="text-lg text-gray-600">Loading applications...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Applications</h1>
              <p className="text-gray-600 mt-2">Manage and review all job applications</p>
            </div>
            <button
              onClick={fetchApplications}
              className="inline-flex items-center px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors duration-200 shadow-sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{applications.length}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {applications.filter(app => app.status === 'pending').length}
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Accepted</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {applications.filter(app => app.status === 'accepted').length}
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                  <UserCheck className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-rose-600 mt-1">
                    {applications.filter(app => app.status === 'rejected').length}
                  </p>
                </div>
                <div className="p-3 bg-rose-50 rounded-lg">
                  <UserX className="h-6 w-6 text-rose-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                />
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                
                <button className="inline-flex items-center px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl mb-6 flex items-center">
            <div className="flex-1">{error}</div>
            <button onClick={fetchApplications} className="text-red-700 hover:text-red-800 font-medium">
              Retry
            </button>
          </div>
        )}

        {/* Applications Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Applicant
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Job Position
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Applied Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Resume
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApplications.map((application) => (
                  <tr key={application._id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <Image 
                            src={application.applicant?.profile?.profilePhoto}
                            alt={application.applicant?.fullname}
                            fallbackText={application.applicant?.fullname || application.applicant?.email}
                            className="h-10 w-10 rounded-full object-cover border border-gray-200"
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {application.applicant?.fullname || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {application.applicant?.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {application.job?.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Building className="h-4 w-4 mr-1 text-gray-400" />
                        {application.job?.company?.name || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                        {new Date(application.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="mr-2 text-gray-400">
                          {getStatusIcon(application.status)}
                        </span>
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(application.status)}`}>
                          {application.status || 'pending'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {application.applicant?.profile?.resume ? (
                        <button
                          onClick={() => handleViewResume(application.applicant.profile.resume, application.applicant._id)}
                          className="text-indigo-600 hover:text-indigo-900 flex items-center space-x-1"
                          title="View Resume"
                        >
                          <FileText className="h-5 w-5" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="text-gray-400">No resume</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewDetails(application)}
                          className="text-indigo-600 hover:text-indigo-900 p-2"
                          title="View Details"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(application._id, 'accepted')}
                          className="text-green-600 hover:text-green-900 p-2"
                          title="Accept Application"
                        >
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(application._id, 'rejected')}
                          className="text-rose-600 hover:text-rose-900 p-2"
                          title="Reject Application"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>}
                        
                        <button
                          onClick={() => handleDeleteApplication(application._id)}
                          className="inline-flex items-center p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                          title="Delete Application"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredApplications.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <div className="text-gray-400 text-lg mb-2">No applications found</div>
                <p className="text-gray-500 text-sm">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'No applications have been submitted yet'
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Application Details Modal */}
        {showModal && selectedApplication && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
              
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-gray-900">Application Details</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <UserCheck className="h-4 w-4 mr-1" />
                      Applicant Name
                    </label>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedApplication.applicant?.fullname || 'N/A'}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      Email
                    </label>
                    <p className="text-sm text-gray-900">{selectedApplication.applicant?.email}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500">Job Position</label>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.job?.title}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Building className="h-4 w-4 mr-1" />
                      Company
                    </label>
                    <p className="text-sm text-gray-900">{selectedApplication.job?.company?.name || 'N/A'}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <div className="flex items-center">
                      <span className="mr-2 text-gray-400">
                        {getStatusIcon(selectedApplication.status)}
                      </span>
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedApplication.status)}`}>
                        {selectedApplication.status || 'pending'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Applied Date
                    </label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedApplication.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {selectedApplication.coverLetter && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 mb-3 block flex items-center">
                      <FileText className="h-4 w-4 mr-1" />
                      Cover Letter
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedApplication.coverLetter}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="inline-flex items-center px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200"
                >
                  <X className="h-4 w-4 mr-2" />
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resume Modal */}
      {showResumeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-11/12 max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-medium">Resume</h3>
              <button 
                onClick={() => {
                  setShowResumeModal(false);
                  // Clean up the blob URL
                  if (currentResume) {
                    URL.revokeObjectURL(currentResume);
                    setCurrentResume(null);
                  }
                }}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {currentResume ? (
                <iframe 
                  src={currentResume} 
                  className="w-full h-full min-h-[70vh] border rounded"
                  title="Resume"
                />
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-500">
                  Loading resume...
                </div>
              )}
            </div>
            <div className="flex justify-end p-4 border-t">
              <a
                href={currentResume}
                download="resume.pdf"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                onClick={(e) => {
                  if (!currentResume) {
                    e.preventDefault();
                  }
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Resume
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;