// redux/jobSlice.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Thunk: server-side search by keyword
export const getAllJobs = createAsyncThunk(
  "job/getAllJobs",
  async (keyword = "") => {
    const res = await fetch(
      `http://localhost:5000/api/v1/job/get?keyword=${encodeURIComponent(
        keyword
      )}`,
      {
        method: "GET",
        credentials: "include",
      }
    );
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.message || "Failed to fetch jobs");
    }
    return data.jobs; // only the array
  }
);

export const getJobById = createAsyncThunk("job/getJobById", async (id) => {
  const res = await fetch(`http://localhost:5000/api/v1/job/get/${id}`, {
    method: "GET",
    credentials: "include",
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || "Failed to fetch job");
  }
  return data.job; // only the job
});

// Thunk: get match between current user's resume and a job
export const getMyJobMatchForJob = createAsyncThunk(
  "job/getMyJobMatchForJob",
  async (jobId) => {
    const res = await fetch(`http://localhost:5000/api/v1/ai/my-match/${jobId}`, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.message || "Failed to fetch match");
    }
    return { jobId, matchPercentage: data.matchPercentage, score: data.similarityScore };
  }
);

const initialState = {
  allJobs: [],
  loading: false,
  error: null,

  // UI/filters state
  searchedQuery: "",
  salaryRange: [0, 200000],
  selectedJobTypes: [], // e.g. ["Full-time", "Internship"]
  selectedExperienceLevels: [], // e.g. [0,1,2,3,5]
  myMatches: {}, // jobId -> { matchPercentage, score }
};

const jobSlice = createSlice({
  name: "job",
  initialState,
  reducers: {
    setSearchedQuery: (state, action) => {
      state.searchedQuery = action.payload;
    },
    setSalaryRange: (state, action) => {
      state.salaryRange = action.payload; // [min,max]
    },
    toggleJobType: (state, action) => {
      const t = action.payload;
      state.selectedJobTypes = state.selectedJobTypes.includes(t)
        ? state.selectedJobTypes.filter((x) => x !== t)
        : [...state.selectedJobTypes, t];
    },
    toggleExperienceLevel: (state, action) => {
      const lvl = action.payload;
      state.selectedExperienceLevels = state.selectedExperienceLevels.includes(
        lvl
      )
        ? state.selectedExperienceLevels.filter((x) => x !== lvl)
        : [...state.selectedExperienceLevels, lvl];
    },
    clearFilters: (state) => {
      state.salaryRange = [0, 200000];
      state.selectedJobTypes = [];
      state.selectedExperienceLevels = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.allJobs = action.payload;
      })
      .addCase(getAllJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || "Something went wrong";
      })
      .addCase(getJobById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getJobById.fulfilled, (state, action) => {
        state.loading = false;
        state.job = action.payload;
      })
      .addCase(getJobById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || "Something went wrong";
      })
      // match
      .addCase(getMyJobMatchForJob.pending, (state) => {
        // keep existing loading flag unchanged to avoid UI jank; optional
      })
      .addCase(getMyJobMatchForJob.fulfilled, (state, action) => {
        const { jobId, matchPercentage, score } = action.payload;
        state.myMatches[jobId] = { matchPercentage, score };
      })
      .addCase(getMyJobMatchForJob.rejected, (state, action) => {
        // keep error lightweight; don't override primary job list errors
      });
  },
});

export const {
  setSearchedQuery,
  setSalaryRange,
  toggleJobType,
  toggleExperienceLevel,
  clearFilters,
} = jobSlice.actions;

export default jobSlice.reducer;
