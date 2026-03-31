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
  customer: Customer | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}



const initialState: CustomerState = {
  customer: null,
  loading: false,
  error: null,
  successMessage: null,
};

export const createCustomer = createAsyncThunk(
  "customer/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {

        const response = await api.postEvents('/api/v1/customer', payload );
        console.log(response.data);
        return response.data;

    } 
    catch (err: any){
        return rejectWithValue(err.response?.data?.error);
    }

  }
);

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder      .addCase(createCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      
      })
        .addCase(createCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customer = action.payload;
        })
        .addCase(createCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default customerSlice.reducer;
