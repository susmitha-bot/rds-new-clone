import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface MicrosoftTeam {
  id: string;
  displayName: string;
}

interface MicrosoftTeamState {
  teams: MicrosoftTeam[];
  loading: boolean;
  error: string | null;
}

const initialState: MicrosoftTeamState = {
  teams: [],
  loading: false,
  error: null,
};

export const fetchMicrosoftTeams = createAsyncThunk(
  "microsoftTeam/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/microsoft-team`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch Microsoft teams");
    }
  }
);

const microsoftTeamSlice = createSlice({
  name: "microsoftTeam",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMicrosoftTeams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMicrosoftTeams.fulfilled, (state, action) => {
        state.loading = false;
        state.teams = action.payload || [];
      })
      .addCase(fetchMicrosoftTeams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default microsoftTeamSlice.reducer;
