import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export interface Currency {
  id: number | string;
  currencyName: string;
  currencyCode: string;
  conversionRate: number | string;
}

interface CurrencyState {
  currencies: Currency[];
  loading: boolean;
  error: string | null;
}

const initialState: CurrencyState = {
  currencies: [],
  loading: false,
  error: null,
};


export const fetchCurrencyList = createAsyncThunk(
  "currency/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/currency`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to fetch currencies");
    }
  }
);


export const createCurrency = createAsyncThunk(
  "currency/create",
  async (payload: Omit<Currency, 'id'>, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/currency`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to create currency");
    }
  }
);


export const updateCurrencyRate = createAsyncThunk(
  "currency/updateRate",
  async ({ id, conversionRate }: { id: number | string; conversionRate: number | string }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/currency/${id}`, { conversionRate });
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to update conversion rate");
    }
  }
);


export const updateFullCurrency = createAsyncThunk(
  "currency/updateFull",
  async ({ id, payload }: { id: number | string; payload: Partial<Currency> }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/currency/${id}`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to update currency");
    }
  }
);

export const deleteCurrency = createAsyncThunk(
  "currency/delete",
  async (id: number | string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/currency/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to delete currency");
    }
  }
);

const currencySlice = createSlice({
  name: "currency",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrencyList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrencyList.fulfilled, (state, action) => {
        state.loading = false;
        state.currencies = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchCurrencyList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createCurrency.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCurrency.fulfilled, (state,) => {
        state.loading = false;

      })
      .addCase(createCurrency.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateCurrencyRate.fulfilled, (state, action) => {
        state.currencies = state.currencies.map((c) =>
          c.id === action.meta.arg.id ? { ...c, conversionRate: action.meta.arg.conversionRate } : c
        );
      })
      .addCase(updateFullCurrency.fulfilled, (state, action) => {
        state.currencies = state.currencies.map((c) =>
          c.id === action.meta.arg.id ? { ...c, ...action.meta.arg.payload } : c
        );
      })
      .addCase(deleteCurrency.fulfilled, (state, action) => {
        state.currencies = state.currencies.filter((c) => c.id !== action.payload);
      });
  },
});

export default currencySlice.reducer;
