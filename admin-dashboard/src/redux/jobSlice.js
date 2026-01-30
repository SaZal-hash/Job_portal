import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  jobs: [],
  loading: false,
  error: null,
};

const jobSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    fetchJobsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchJobsSuccess: (state, action) => {
      state.loading = false;
      state.jobs = action.payload;
      state.error = null;
    },
    fetchJobsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateJobStatus: (state, action) => {
      const { jobId, status } = action.payload;
      const job = state.jobs.find(j => j._id === jobId);
      if (job) {
        job.status = status;
      }
    },
    deleteJob: (state, action) => {
      state.jobs = state.jobs.filter(job => job._id !== action.payload);
    },
  },
});

export const { 
  fetchJobsStart, 
  fetchJobsSuccess, 
  fetchJobsFailure, 
  updateJobStatus, 
  deleteJob 
} = jobSlice.actions;
export default jobSlice.reducer; 