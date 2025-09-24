// import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";


// // admin k liye h 
// export const getAllApplicants = createAsyncThunk(
//     "application/applyApplicants",
//     async (jobId) => {
//         const res = await fetch(
//             `http://localhost:5000/api/v1/application/apply/${jobId}`,
//             {
//                 method: "POST",
//                 credentials: "include",
//             }
//         );
//         const data = await res.json();
//         if (!data.success) {
//             throw new Error(data.message || "Failed to fetch applicants");
//         }
//         return data.applicants; // only the array
//     }
// );
// // student ne apply kia 
// export const applyJob = createAsyncThunk(
//     "application/applyJob",
//     async (jobId) => {
//         const res = await fetch(
//             `http://localhost:5000/api/v1/application/apply/${jobId}`,
//             {
//                 method: "POST",
//                 credentials: "include",
//             }
//         );
//         const data = await res.json();
//         console.log(data);
//         if (!data.success) {
//             throw new Error(data.message || "Failed to apply for job");
//         }
//         return data.job; // only the job object
//     }
// );

// export const getMyApplications = createAsyncThunk(
//     "application/getMyApplications",
//     async () => {
//         const res = await fetch(
//             `http://localhost:5000/api/v1/application/get`,
//             {
//                 method: "GET",
//                 credentials: "include",
//             }
//         );
//         const data = await res.json();
//         console.log(data);
//         if (!data.success) {
//             throw new Error(data.message || "Failed to fetch applications");
//         }
//         return data.applications; // only the array
//     }
// );

// const applicationSlice = createSlice({
//     name:'application',
//     initialState:{
//         // admin
//         applicants:null,
//         // students 
//         applications:null, 
//         loading:false,
//         error:null,
//         job:null,
//     },
//     reducers:{
//         setAllApplicants:(state,action) => {
//             state.applicants = action.payload;
//         }
//     },
//     extraReducers:(builder) => {
//         builder.addCase(getAllApplicants.pending,(state) => {
//             state.loading = true;
//             state.error = null;
//         })
//         .addCase(getAllApplicants.fulfilled,(state,action) => {
//             state.loading = false;
//             state.applicants = action.payload;
//         })
//         .addCase(getAllApplicants.rejected,(state,action) => {
//             state.loading = false;
//             state.error = action.error?.message || "Something went wrong";
//         })
//         .addCase(applyJob.pending,(state) => {
//             state.loading = true;
//             state.error = null;
//         })
//         .addCase(applyJob.fulfilled,(state,action) => {
//             state.loading = false;
//             state.job = action.payload;
//         })
//         .addCase(applyJob.rejected,(state,action) => {
//             state.loading = false;
//             state.error = action.error?.message || "Something went wrong";
//         })
//         .addCase(getMyApplications.pending,(state) => {
//             state.loading = true;
//             state.error = null;
//         })
//         .addCase(getMyApplications.fulfilled,(state,action) => {
//             state.loading = false;
//             state.applicants = action.payload;
//         })
//         .addCase(getMyApplications.rejected,(state,action) => {
//             state.loading = false;
//             state.error = action.error?.message || "Something went wrong";
//         })
//         .addCase(getMyApplications.fulfilled,(state,action) => {
//             state.loading = false;
//             state.applications = action.payload; // ✅ store in correct place
//         })
//         .addCase(getMyApplications.rejected,(state,action) => {
//             state.loading = false;
//             state.error = action.error?.message || "Something went wrong";
//         })        
//     }
// });
// export const {setAllApplicants,setApplyJob,setMyApplications} = applicationSlice.actions;
// export default applicationSlice.reducer;



import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// admin k liye h 
export const getAllApplicants = createAsyncThunk(
    "application/applyApplicants",
    async (jobId) => {
        const res = await fetch(
            `http://localhost:5000/api/v1/application/apply/${jobId}`,
            {
                method: "POST",
                credentials: "include",
            }
        );
        const data = await res.json();
        if (!data.success) {
            throw new Error(data.message || "Failed to fetch applicants");
        }
        return data.applicants; // only the array
    }
);

// student ne apply kia 
export const applyJob = createAsyncThunk(
    "application/applyJob",
    async (jobId) => {
        const res = await fetch(
            `http://localhost:5000/api/v1/application/apply/${jobId}`,
            {
                method: "POST",
                credentials: "include",
            }
        );
        const data = await res.json();
        console.log(data);
        if (!data.success) {
            throw new Error(data.message || "Failed to apply for job");
        }
        return data.job; // only the job object
    }
);

export const getMyApplications = createAsyncThunk(
    "application/getMyApplications",
    async () => {
        const res = await fetch(
            `http://localhost:5000/api/v1/application/get`,
            {
                method: "GET",
                credentials: "include",
            }
        );
        const data = await res.json();
        console.log(data);
        if (!data.success) {
            throw new Error(data.message || "Failed to fetch applications");
        }
        return data.applications; // only the array
    }
);

const applicationSlice = createSlice({
    name: "application",
    initialState: {
        applicants: null,     // admin side
        applications: null,   // student side
        loading: false,
        error: null,
        job: null,
    },
    reducers: {
        setAllApplicants: (state, action) => {
            state.applicants = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // admin applicants
            .addCase(getAllApplicants.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllApplicants.fulfilled, (state, action) => {
                state.loading = false;
                state.applicants = action.payload;
            })
            .addCase(getAllApplicants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error?.message || "Something went wrong";
            })
            // apply job
            .addCase(applyJob.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(applyJob.fulfilled, (state, action) => {
                state.loading = false;
                state.job = action.payload;
            })
            .addCase(applyJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error?.message || "Something went wrong";
            })
            // my applications
            .addCase(getMyApplications.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getMyApplications.fulfilled, (state, action) => {
                state.loading = false;
                state.applications = action.payload; // ✅ fixed
            })
            .addCase(getMyApplications.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error?.message || "Something went wrong";
            });
    },
});

export const { setAllApplicants } = applicationSlice.actions;
export default applicationSlice.reducer;
