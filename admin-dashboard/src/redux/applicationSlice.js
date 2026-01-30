import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  applications: [],
  loading: false,
  error: null,
};

const applicationSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    fetchApplicationsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchApplicationsSuccess: (state, action) => {
      state.loading = false;
      state.applications = action.payload;
      state.error = null;
    },
    fetchApplicationsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateApplicationStatus: (state, action) => {
      const { applicationId, status } = action.payload;
      const application = state.applications.find(a => a._id === applicationId);
      if (application) {
        application.status = status;
      }
    },
    deleteApplication: (state, action) => {
      state.applications = state.applications.filter(app => app._id !== action.payload);
    },
  },
});

export const { 
  fetchApplicationsStart, 
  fetchApplicationsSuccess, 
  fetchApplicationsFailure, 
  updateApplicationStatus, 
  deleteApplication 
} = applicationSlice.actions;
export default applicationSlice.reducer; 