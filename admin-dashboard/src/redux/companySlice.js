import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  companies: [],
  loading: false,
  error: null,
};

const companySlice = createSlice({
  name: 'companies',
  initialState,
  reducers: {
    fetchCompaniesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCompaniesSuccess: (state, action) => {
      state.loading = false;
      state.companies = action.payload;
      state.error = null;
    },
    fetchCompaniesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateCompanyStatus: (state, action) => {
      const { companyId, status } = action.payload;
      const company = state.companies.find(c => c._id === companyId);
      if (company) {
        company.status = status;
      }
    },
    deleteCompany: (state, action) => {
      state.companies = state.companies.filter(company => company._id !== action.payload);
    },
  },
});

export const { 
  fetchCompaniesStart, 
  fetchCompaniesSuccess, 
  fetchCompaniesFailure, 
  updateCompanyStatus, 
  deleteCompany 
} = companySlice.actions;
export default companySlice.reducer; 