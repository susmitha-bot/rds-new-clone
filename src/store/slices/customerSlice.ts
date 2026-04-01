import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface BankDetails {
  id: number;
  customerId: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  bsbOrRoutingCode: string;
  swiftOrIfscCode: string;
  taxId: string;
}

interface Contact {
  id: number;
  customerId: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  isPrimary: boolean;
  image: string;
}

export interface Customer {
  id: number;
  orgName: string;
  type: string;
  logo: string;
  shortWord: string;
  website: string;
  description: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  isActive: boolean;
  bankDetails: BankDetails;
  contacts: Contact[];
  createdAt: string;
  updatedAt: string;

}

interface CustomerState {
  customers: Customer[];  
  selectedCustomer: Customer | null;
  page: number;
  limit: number;
  total_pages: number;    // list from fetchCustomerList
  customer: Customer | null;   // single record from createCustomer / future fetchById
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: CustomerState = {
  customers: [],
  selectedCustomer: null,
  customer: null,
  page: 1,
  limit: 0,
  total_pages: 0,
  loading: false,
  error: null,
  successMessage: null,
};

export const createCustomer = createAsyncThunk(
  "customer/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const response = await api.postEvents('/api/v1/customer', payload);
      console.log(response.data);
      return response.data as Customer;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

export const fetchCustomerList = createAsyncThunk(
  "customer/fetchList",
  async (params:{search?:string,page?:number,limit?:number,type?:string,city?:string,state?:string}, { rejectWithValue }) => {
    try {

      const queryParams = new URLSearchParams();
      if (params.search) queryParams.append("search", params.search);
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());
      if (params.type) queryParams.append("type", params.type);
      if (params.city) queryParams.append("city", params.city);
      if (params.state) queryParams.append("state", params.state);

      const queryString = queryParams.toString();
      const url = `/api/v1/customer${queryString ? `?${queryString}` : ""}`;
      const response = await api.getEvents(url);
      console.log("Fetched Customers:", response.data.response.data);
      return response.data.response;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);


export const fetchCustomerById = createAsyncThunk(
  "customer/fetchById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/customer/${id}`);
      console.log("Fetched Customer Detail:", response.data.data);
      return response.data.data as Customer;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);


const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customer = action.payload;       // single Customer ✓
      })
      .addCase(createCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchCustomerList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerList.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data; 
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.total_pages = action.payload.total_pages;    
      })
      .addCase(fetchCustomerList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCustomerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomer = action.payload; 
      })
      .addCase(fetchCustomerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default customerSlice.reducer;