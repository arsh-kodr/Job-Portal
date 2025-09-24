// src/redux/features/authSlice.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";


export const registerUser = createAsyncThunk(
  "auth/register",
  async (formData, thunkAPI) => {
    try {
      const response = await axios.post(
            "http://localhost:5000/api/v1/user/auth/register",
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );

      const data = await response.data;
      console.log(data);
      return { user: data.user, token: data.token };
    } catch (error) {
      console.log(error);
      return thunkAPI.rejectWithValue("failed to register user");
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (user, thunkAPI) => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/user/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(user),
        }
      );

      const data = await response.json();
      return { user: data.user, token: data.token };
    } catch (error) {
      console.log(error);
      return thunkAPI.rejectWithValue("failed to login user");
    }
  }
);

// Upload resume to AI endpoint for processing (embeddings + Cloudinary)
export const uploadResumeAI = createAsyncThunk(
  "auth/uploadResumeAI",
  async (file, thunkAPI) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "http://localhost:5000/api/v1/ai/process-resume",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      return response.data; // { success, fileUrl }
    } catch (error) {
      const message = error?.response?.data?.message || "failed to upload resume";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (formData, thunkAPI) => {
    try {
      const response = await axios.patch(
        "http://localhost:5000/api/v1/user/update/profile",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      const data = await response.data;
      console.log(data);
      return data;
    } catch (error) {
      console.log(error);
      return thunkAPI.rejectWithValue("failed to update profile");
    }
  }
);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  resumeUploading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
      builder.addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
      builder.addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
      // AI resume upload
      builder
      .addCase(uploadResumeAI.pending, (state) => {
        state.resumeUploading = true;
        state.error = null;
      })
      .addCase(uploadResumeAI.fulfilled, (state, action) => {
        state.resumeUploading = false;
        if (state.user) {
          if (!state.user.profile) state.user.profile = {};
          state.user.profile.resume = action.payload?.fileUrl;
          const uploadedFile = action.meta?.arg;
          if (uploadedFile?.name) {
            state.user.profile.resumeOriginalName = uploadedFile.name;
          }
        }
      })
      .addCase(uploadResumeAI.rejected, (state, action) => {
        state.resumeUploading = false;
        state.error = action.payload || action.error?.message || null;
      });
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, clearError } =
  authSlice.actions;
export default authSlice.reducer;
