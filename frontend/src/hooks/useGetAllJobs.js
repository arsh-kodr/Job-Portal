// // In useGetAllJobs.js
// import {useSelector, useDispatch} from "react-redux";
// import {useEffect} from "react";
// import {setJobs, setLoading, setError } from "../redux/jobSlice";
// import axios from "axios";

// export const useGetAllJobs = () => {
//     const dispatch = useDispatch();
//     const {searchedQuery} = useSelector((state) => state.job);
    
//     useEffect(() => {
//         const fetchJobs = async () => {
//             try {
//                 dispatch(setLoading(true));
//                 const { data } = await axios.get(
//                     `http://localhost:5000/api/v1/job/get?keyword=${searchedQuery || ''}`,
//                     { withCredentials: true }
//                 );
//                 dispatch(setJobs(data));
//                 dispatch(setError(null));
//             } catch (err) {
//                 console.error('Error fetching jobs:', err);
//                 dispatch(setError(err.response?.data?.message || 'Failed to fetch jobs'));
//             } finally {
//                 dispatch(setLoading(false));
//             }
//         };

//         fetchJobs();
//     }, [searchedQuery, dispatch]);
    
//     return { loading: useSelector((state) => state.job.loading) };
// };


// hooks/useGetAllJobs.js
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllJobs } from "../redux/jobSlice";

export const useGetAllJobs = () => {
  const dispatch = useDispatch();
  const { searchedQuery, loading, error } = useSelector((s) => s.job);

  // debounce keyword → avoid spamming the API
  const timerRef = useRef(null);
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      dispatch(getAllJobs(searchedQuery || ""));
    }, 300); // 300ms debounce
    return () => clearTimeout(timerRef.current);
  }, [dispatch, searchedQuery]);

  return { loading, error };
};
