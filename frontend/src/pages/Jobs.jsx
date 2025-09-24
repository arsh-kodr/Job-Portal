// pages/Jobs.jsx
"use client";
import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Search, Filter } from "lucide-react";
import Job from "../components/Job";
import { useDispatch, useSelector } from "react-redux";
import {
  clearFilters,
  setSalaryRange,
  setSearchedQuery,
  toggleExperienceLevel,
  toggleJobType,
} from "../redux/jobSlice";
import { useGetAllJobs } from "../hooks/useGetAllJobs";

const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract"];
const EXPERIENCE_LEVELS = [0, 1, 2, 3, 5];

const Jobs = () => {
  const dispatch = useDispatch();
  const {
    allJobs,
    searchedQuery,
    salaryRange,
    selectedJobTypes,
    selectedExperienceLevels,
    loading,
    error,
  } = useSelector((state) => state.job);

  // Kick off fetch via hook (server-side keyword search)
  const { loading: jobsLoading } = useGetAllJobs();

  // Client-side filter for salary, types, levels
  const filteredJobs = useMemo(() => {
    let arr = Array.isArray(allJobs) ? allJobs : [];

    // Salary
    arr = arr.filter(
      (j) =>
        typeof j.salary === "number" &&
        j.salary >= salaryRange[0] &&
        j.salary <= salaryRange[1]
    );

    // Job types
    if (selectedJobTypes.length) {
      arr = arr.filter((j) => selectedJobTypes.includes(j.jobType));
    }

    // Experience levels
    if (selectedExperienceLevels.length) {
      arr = arr.filter((j) =>
        selectedExperienceLevels.includes(Number(j.experienceLevel))
      );
    }

    return arr;
  }, [allJobs, salaryRange, selectedJobTypes, selectedExperienceLevels]);

  if (loading || jobsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        Loading jobs...
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 text-center p-4">Error: {error}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Filter Button */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search jobs, companies, keywords..."
              value={searchedQuery}
              onChange={(e) => dispatch(setSearchedQuery(e.target.value))}
              className="pl-10 w-full"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="w-full md:w-80 space-y-6 p-4 bg-white rounded-2xl shadow-sm">
            {/* Salary Range */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold mb-2">Salary Range</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dispatch(clearFilters())}
                >
                  Reset
                </Button>
              </div>
              <Slider
                value={salaryRange}
                onValueChange={(v) => dispatch(setSalaryRange(v))}
                min={0}
                max={200000}
                step={5000}
              />
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>₹{salaryRange[0].toLocaleString("en-IN")}</span>
                <span>₹{salaryRange[1].toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Job Type */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Job Type</h3>
              <div className="space-y-2">
                {JOB_TYPES.map((type) => (
                  <label key={type} className="flex items-center space-x-2">
                    <Checkbox
                      checked={selectedJobTypes.includes(type)}
                      onCheckedChange={() => dispatch(toggleJobType(type))}
                    />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Experience Level</h3>
              <div className="space-y-2">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <label key={lvl} className="flex items-center space-x-2">
                    <Checkbox
                      checked={selectedExperienceLevels.includes(lvl)}
                      onCheckedChange={() =>
                        dispatch(toggleExperienceLevel(lvl))
                      }
                    />
                    <span className="text-sm">
                      {lvl === 0 ? "Fresher" : `${lvl}+ years`}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Job Listings */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">All Jobs</h2>
              <div className="text-sm text-gray-500">
                Showing {filteredJobs.length}{" "}
                {filteredJobs.length === 1 ? "job" : "jobs"}
              </div>
            </div>

            <div className="space-y-4">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <motion.div
                    key={job._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Job job={job} />
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-500">
                  No jobs found matching your criteria.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
