import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";



interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscOrIban: string;
  branch: string;
  swiftCode: string;
}

interface Company {
  id: string;
  name: string;
  legalName: string;
  registrationNumber: string;
  taxType: string;
  taxNumber: string;
  currencyType: string;
  logo: string;
  industry: string;
  incorporationDate: string;
  status: string;
  bankDetails: BankDetails;
  address?: string;
  additional_information?: any[]; // Update to match API response
  [key: string]: any;
}

interface CompanyState {
  companies: Company[];
  companyDetail: Company | null;
  loading: boolean;
  error: string | null;
}

const initialState: CompanyState = {
  companies: [],
  companyDetail: null,
  loading: false,
  error: null,
};
// Fetch company list
export const fetchCompanyList = createAsyncThunk(
  "company/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getEvents("/api/v1/company");
      // Access nested response.data.response.companies
      return response.data.response.companies;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Fetch company detail
export const fetchCompanyDetail = createAsyncThunk(
  "company/fetchDetail",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/company/${id}`);
      // Assuming singular company is also nested under response
      return response.data.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Create company
export const createCompany = createAsyncThunk(
  "company/create",
  async (payload: FormData | any, { rejectWithValue }) => {
    try {
      // If payload is FormData, keep it as is; otherwise, use it directly
      const response = await api.postEvents("/api/v1/company", payload,{headers:{'Content-Type': 'multipart/form-data'}});
      return response.data.response.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Edit company
export const editCompany = createAsyncThunk(
  "company/edit",
  async ({ id, payload }: { id: string; payload: FormData | any }, { rejectWithValue }) => {
    try {
      const response = await api.patchEvent(`/api/v1/company/${id}/update`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      return response.data.response.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Change company status (to be implemented)
export const changeCompanyStatus = createAsyncThunk(
  "company/changeStatus",
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await api.patchEvent(`/api/v1/company/${id}/status`, { status });
      return response.data.response.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

const companySlice = createSlice({
  name: "company",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyList.fulfilled, (state, action) => {
        state.loading = false;
        state.companies = action.payload;
      })
      .addCase(fetchCompanyList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchCompanyDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.companyDetail = action.payload;
      })
      .addCase(fetchCompanyDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.companies.push(action.payload);
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(editCompany.fulfilled, (state, action) => {
        state.companyDetail = action.payload;
        // Optionally update in companies list
      })

      .addCase(changeCompanyStatus.fulfilled, (state, action) => {
        state.companyDetail = action.payload;
        // Optionally update in companies list
      });
  },
});

export default companySlice.reducer;
export const {} = companySlice.actions;
