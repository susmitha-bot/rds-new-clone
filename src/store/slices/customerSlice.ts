import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface BankDetails {
  id: number;
  customerId: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ibsRoutingCode: string;
  swiftCode: string;
  ifscCode: string;
  swiftOrIfscCode?:string;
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
  customer: Customer | null;   // single record from createCustomer / future fetchById
  loading: boolean;
  isInitialLoading: boolean;
  isActionLoading: boolean;
  isContactsLoading: boolean;
  pagination: {
    total: number;
    total_pages: number;
  };
  filterOptions: {
    companyTypes: string[];
  };
  error: string | null;
  successMessage: string | null;
}

const initialState: CustomerState = {
  customers: [],
  selectedCustomer: null,
  customer: null,
  page: 1,
  limit: 0,
  loading: false,
  isInitialLoading: true,
  isActionLoading: false,
  isContactsLoading: false,
  pagination: {
    total: 0,
    total_pages: 0,
  },
  filterOptions: {
    companyTypes: []
  },
  error: null,
  successMessage: null,
};

export const createCustomer = createAsyncThunk(
  "customer/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/customer`, payload);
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
      const userId = localStorage.getItem("userId");
      const url = `/api/v1/users/${userId}/customer${queryString ? `?${queryString}` : ""}`;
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
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/customer/${id}`);
      return response.data.data as Customer;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);


export const deleteCustomer = createAsyncThunk(
  "customer/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
     const response = await api.deleteEvents(`/api/v1/users/${userId}/customer/${id}/delete`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);


export const editCustomer = createAsyncThunk(
  "customer/edit",
  async (
    { id, data, updateType = "basic_info" }: { id: number; data: FormData | Record<string, unknown>; updateType?: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/customer/${id}/update?update_type=${updateType}`, data);
      return response.data.response.data as Customer;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to update customer");
    }
  }
);

export const deleteCustomerLogo = createAsyncThunk(
  "customer/deleteLogo",
  async (id: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.deleteEvents(`/api/v1/users/${userId}/customer/${id}/delete_logo`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

export const fetchCompanyTypes = createAsyncThunk(
  "customer/fetchCompanyTypes",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/customer/list_company_types`);
      console.log("response", response.data);
      return response.data.company_types;

    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

export const addCustomerContact = createAsyncThunk(
  "customer/addContact",
  async (
    { id, data }: { id: number; data: { name: string; role: string; email: string; phone: string } },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/customer/${id}/contact_person`, data);
      return response.data.response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to add contact person");
    }
  }
);

export const deleteCustomerContact = createAsyncThunk(
  "customer/deleteContact",
  async (
    { customerId, contactId }: { customerId: number; contactId: number },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/customer/${customerId}/contact_person/${contactId}/delete`);
      return contactId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to delete contact person");
    }
  }
);

export const editCustomerContact = createAsyncThunk(
  "customer/editContact",
  async (
    { customerId, contactId, data }: { customerId: number; contactId: number; data: { name: string; role: string; email: string; phone: string } },
    { rejectWithValue }
  ) => {
    try {
      // Using ?update_type=contact_person as
      // const userId = localStorage.getItem("userId"); per user's pattern request
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/customer/${customerId}/update?update_type=contact_persons&contact_id=${contactId}`, data);
      return response.data.response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to update contact person");
    }
  }
);

export const fetchCustomerContacts = createAsyncThunk(
  "customer/fetchContacts",
  async (customerId: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/customer/${customerId}/contact_person`);
      console.log("Contacts",response.data.response.data)
      return response.data.response.data; 
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to fetch contacts");
    }
  }
);

export const setPrimaryCustomerContact = createAsyncThunk(
  "customer/setPrimaryContact",
  async (
    { customerId, contactId }: { customerId: number; contactId: number },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.patchEvent(`/api/v1/users/${userId}/customer/${customerId}/contact_person/${contactId}/update_primary`, {
        is_primary: true 
      });
      return contactId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to set primary contact");
    }
  }
);

export const updateCustomerBank = createAsyncThunk(
  "customer/updateBank",
  async (
    { id, data }: { id: number; data: any },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/customer/${id}/update?update_type=bank_details`, data);
      return response.data.response.data as Customer;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error ?? "Failed to update bank details");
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
        state.customers = action.payload.data || []; 
        state.page = action.payload.page || 1;
        state.limit = action.payload.limit || 0;
        state.pagination.total_pages = action.payload.total_pages || 0;
        state.pagination.total = action.payload.total || 0;
      })
      .addCase(fetchCustomerList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCustomerById.pending, (state) => {
        state.isInitialLoading = true;
        state.selectedCustomer = null;
        state.error = null;
      })
      .addCase(fetchCustomerById.fulfilled, (state, action) => {
        state.isInitialLoading = false;
        state.selectedCustomer = action.payload; 
      })
      .addCase(fetchCustomerById.rejected, (state, action) => {
        state.isInitialLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.loading= false;
        state.customers = state.customers.filter(c => c.id !== action.meta.arg);
      })
      .addCase(deleteCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(editCustomer.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(editCustomer.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.selectedCustomer = action.payload;
        // also keep the list in sync if the record is there
        state.customers = state.customers.map((c) =>
          c.id === action.payload.id ? action.payload : c
        );
      })
      .addCase(editCustomer.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCustomerLogo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomerLogo.fulfilled, (state) => {
        state.loading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.logo = "";
        }
        // Force the customers list to sync if needed
        if (state.customer) state.customer.logo = "";
      })
      .addCase(deleteCustomerLogo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCompanyTypes.fulfilled, (state, action) => {
        state.filterOptions.companyTypes = action.payload || [];
      })
      .addCase(addCustomerContact.pending, (state) => {
        state.isContactsLoading = true;
        state.error = null;
      })
      .addCase(addCustomerContact.fulfilled, (state, action) => {
        state.isContactsLoading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.contacts = [
            ...state.selectedCustomer.contacts,
            action.payload,
          ];
        }
      })
      .addCase(addCustomerContact.rejected, (state, action) => {
        state.isContactsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCustomerContact.pending, (state) => {
        state.isContactsLoading = true;
        state.error = null;
      })
      .addCase(deleteCustomerContact.fulfilled, (state, action) => {
        state.isContactsLoading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.contacts = state.selectedCustomer.contacts.filter(c => c.id !== action.payload);
        }
      })
      .addCase(deleteCustomerContact.rejected, (state, action) => {
        state.isContactsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCustomerContacts.pending, (state) => {
        state.isContactsLoading = true;
        state.error = null;
      })
      .addCase(fetchCustomerContacts.fulfilled, (state, action) => {
        state.isContactsLoading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.contacts = action.payload;
        }
      })
      .addCase(fetchCustomerContacts.rejected, (state, action) => {
        state.isContactsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(setPrimaryCustomerContact.pending, (state) => {
        state.isContactsLoading = true;
        state.error = null;
      })
      .addCase(setPrimaryCustomerContact.fulfilled, (state, action) => {
        state.isContactsLoading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.contacts = state.selectedCustomer.contacts.map((c) => ({
            ...c,
            isPrimary: c.id === action.payload,
          }));
        }
      })
      .addCase(setPrimaryCustomerContact.rejected, (state, action) => {
        state.isContactsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(editCustomerContact.fulfilled, (state, action) => {
        state.isContactsLoading = false;
        if (state.selectedCustomer) {
          state.selectedCustomer.contacts = state.selectedCustomer.contacts.map((c) =>
            c.id === action.payload.id ? action.payload : c
          );
        }
      })
      .addCase(editCustomerContact.rejected, (state, action) => {
        state.isContactsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateCustomerBank.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(updateCustomerBank.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.selectedCustomer = action.payload;
        state.customers = state.customers.map((c) =>
          c.id === action.payload.id ? action.payload : c
        );
      })
      .addCase(updateCustomerBank.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = action.payload as string;
      })
  },
});

export default customerSlice.reducer;