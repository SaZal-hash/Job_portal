import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompaniesStart, fetchCompaniesSuccess, fetchCompaniesFailure, updateCompanyStatus, deleteCompany } from '../redux/companySlice';
import { 
  Eye, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  Building,
  MapPin,
  Calendar,
  Globe,
  Users,
  TrendingUp,
  X,
  MoreVertical,
  Shield
} from 'lucide-react';
import axios from 'axios';
import Image from './ui/Image';

const Companies = () => {
  const dispatch = useDispatch();
  const { companies, loading, error } = useSelector((state) => state.companies);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    dispatch(fetchCompaniesStart());
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:3001/api/v1/admin/companies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      dispatch(fetchCompaniesSuccess(response.data.companies));
    } catch (error) {
      dispatch(fetchCompaniesFailure(error.response?.data?.message || 'Failed to fetch companies'));
    }
  };

  const handleStatusUpdate = async (companyId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      // Optimistically update the UI
      const previousCompanies = [...companies];
      dispatch(updateCompanyStatus({ companyId, status: newStatus }));
      
      try {
        await axios.patch(
          `http://localhost:3001/api/v1/admin/companies/${companyId}/status`,
          { status: newStatus },
          { 
            headers: { 
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            } 
          }
        );
        
        // Show success message
        alert(`Company has been ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      } catch (error) {
        // Revert the optimistic update on error
        dispatch(fetchCompaniesSuccess(previousCompanies));
        
        const errorMessage = error.response?.data?.message || 'Failed to update company status';
        alert(`Error: ${errorMessage}`);
        console.error('Error updating company status:', error);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      alert('An unexpected error occurred. Please try again.');
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      try {
        const token = localStorage.getItem('adminToken');
        await axios.delete(`http://localhost:3001/api/v1/admin/companies/${companyId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        dispatch(deleteCompany(companyId));
      } catch (error) {
        console.error('Error deleting company:', error);
      }
    }
  };

  const viewCompanyDetails = (company) => {
    setSelectedCompany(company);
    setShowModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'inactive':
        return 'bg-rose-50 text-rose-700 border border-rose-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:
        return 'bg-gray-50 text-gray-700 border border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-3 w-3" />;
      case 'inactive':
        return <XCircle className="h-3 w-3" />;
      case 'pending':
        return <Shield className="h-3 w-3" />;
      default:
        return <Building className="h-3 w-3" />;
    }
  };

  // Filter companies based on search term and status
  const filteredCompanies = companies.filter(company => {
    const matchesSearch = 
      company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
          <div className="text-lg text-gray-600">Loading companies...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">Companies</h1>
              <p className="text-gray-600 mt-2">Manage and monitor all registered companies</p>
            </div>
            <button
              onClick={fetchCompanies}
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
                  <p className="text-sm font-medium text-gray-600">Total Companies</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{companies.length}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {companies.filter(company => company.status === 'active').length}
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Inactive</p>
                  <p className="text-2xl font-bold text-rose-600 mt-1">
                    {companies.filter(company => company.status === 'inactive').length}
                  </p>
                </div>
                <div className="p-3 bg-rose-50 rounded-lg">
                  <XCircle className="h-6 w-6 text-rose-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {companies.filter(company => company.status === 'pending').length}
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg">
                  <Shield className="h-6 w-6 text-amber-600" />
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
                  placeholder="Search companies by name, industry, or location..."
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
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="pending">Pending</option>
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
            <button onClick={fetchCompanies} className="text-red-700 hover:text-red-800 font-medium">
              Retry
            </button>
          </div>
        )}

        {/* Companies Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Industry
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Created Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCompanies.map((company) => (
                  <tr key={company._id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <Image 
                            src={company.logo}
                            alt={company.name}
                            fallbackText={company.name}
                            className="h-10 w-10 rounded-lg object-cover border border-gray-200"
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {company.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {company.website || 'No website'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {company.industry || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                        {company.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                        {new Date(company.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="mr-2 text-gray-400">
                          {getStatusIcon(company.status)}
                        </span>
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(company.status)}`}>
                          {company.status || 'inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => viewCompanyDetails(company)}
                          className="inline-flex items-center p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors duration-200"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {company.status === 'active' ? (
                          <button
                            onClick={() => handleStatusUpdate(company._id, 'inactive')}
                            className="inline-flex items-center p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                            title="Deactivate Company"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusUpdate(company._id, 'active')}
                            className="inline-flex items-center p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-200"
                            title="Activate Company"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleDeleteCompany(company._id)}
                          className="inline-flex items-center p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                          title="Delete Company"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredCompanies.length === 0 && (
              <div className="text-center py-12">
                <Building className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <div className="text-gray-400 text-lg mb-2">No companies found</div>
                <p className="text-gray-500 text-sm">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'No companies have been registered yet'
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Company Details Modal */}
        {showModal && selectedCompany && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
              
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-gray-900">Company Details</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="flex items-start space-x-4 mb-6">
                  <div className="flex-shrink-0">
                    <Image 
                      src={selectedCompany.logo}
                      alt={selectedCompany.name}
                      fallbackText={selectedCompany.name}
                      className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                    />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">{selectedCompany.name}</h4>
                    <div className="flex items-center mt-1 text-sm text-gray-600">
                      <Globe className="h-4 w-4 mr-1" />
                      {selectedCompany.website || 'No website available'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500 flex items-center">
                        <Building className="h-4 w-4 mr-2" />
                        Company Name
                      </label>
                      <p className="text-sm font-semibold text-gray-900">{selectedCompany.name}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Industry
                      </label>
                      <p className="text-sm text-gray-900">{selectedCompany.industry || 'N/A'}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Location
                      </label>
                      <p className="text-sm text-gray-900">{selectedCompany.location}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500 flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Company Size
                      </label>
                      <p className="text-sm text-gray-900">{selectedCompany.size || 'N/A'}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <div className="flex items-center">
                        <span className="mr-2 text-gray-400">
                          {getStatusIcon(selectedCompany.status)}
                        </span>
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedCompany.status)}`}>
                          {selectedCompany.status || 'inactive'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-500 flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        Created Date
                      </label>
                      <p className="text-sm text-gray-900">
                        {new Date(selectedCompany.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedCompany.description && (
                  <div className="mt-6">
                    <label className="text-sm font-medium text-gray-500 mb-3 block">About Company</label>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {selectedCompany.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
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
    </div>
  );
};

export default Companies;