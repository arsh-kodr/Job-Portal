import React, { useEffect, useState } from "react";
import {
  MapPin,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Building2,
  ExternalLink,
  CheckCircle,
  Briefcase,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getJobById, getMyJobMatchForJob } from "../redux/jobSlice";
import { applyJob } from "../redux/application";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import MatchScore from "@/components/MatchScore";


const JobDetails = () => {
  
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const { allJobs, loading: isLoading } = useSelector((state) => state.job);
  const { user } = useSelector((state) => state.auth);
  const myMatches = useSelector((state) => state.job.myMatches);
  const { loading: isApplying } = useSelector((state) => state.application);
  const [job, setJob] = useState([]);
  
  useEffect(() => {
    const job = allJobs.find((j) => j._id === id);
    
    if (job) {
      setJob(job);
    } else {
      dispatch(getJobById(id)).then((data) => {
        console.log(data);
        if (data.payload) {
          setJob(data.payload);
        }
      });
    }
  }, [allJobs, id]);

  const hasApplied = job?.applications?.some(app => app.applicant.toString() === user?._id);
  console.log(hasApplied);
  // Fetch match once job is known and user is student
  useEffect(() => {
    if (user && user.role !== "recruiter" && id && !myMatches?.[id]) {
      dispatch(getMyJobMatchForJob(id));
    }
  }, [dispatch, id, user, myMatches]);

  const formatSalary = (salary) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary);
  };

  const getExperienceText = (level) => {
    const levels = {
      1: "Entry Level (0-2 years)",
      2: "Mid Level (2-5 years)",
      3: "Senior Level (5+ years)",
      4: "Lead Level (8+ years)",
    };
    return levels[level] || "Not specified";
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleApply = async () => {
    if (!user) {
      toast.error("Please login to apply for this job");
      return;
    }

    try {
      const result = await dispatch(applyJob(id));
      if (applyJob.fulfilled.match(result)) {
        toast.success("Application submitted successfully!");
        navigate("/student/dashboard/jobs");
        // Optionally update the UI to show application status
      }
    } catch (error) {
      toast.error(error.message || "Failed to apply for the job");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
              <Briefcase className="h-8 w-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Job Not Found
            </h2>
            <p className="text-slate-600">
              The job you're looking for doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header Section */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
                  {job.title}
                </CardTitle>
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="h-5 w-5 text-slate-500" />
                  <span className="text-lg font-medium text-slate-700">
                    {job.company?.name}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{job.jobType}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>
                      {job.position} position{job.position > 1 ? "s" : ""}{" "}
                      available
                    </span>
                  </div>
                </div>
              </div>
              {user?.role !== "recruiter" && (
                <div className="flex flex-col gap-2">
                  {myMatches?.[id] && (
  <MatchScore percentage={myMatches[id].matchPercentage} />
)}
                  <Button
                    size="lg"
                    className="bg-slate-900 hover:bg-slate-800 text-white"
                    onClick={handleApply}
                    disabled={isApplying || hasApplied}
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Applying...
                      </>
                    ) : (
                      hasApplied ? "Applied" : "Apply Now"
                    )}
                  </Button>
                  <Button variant="outline" size="lg">
                    Save Job
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-slate-900">
                  Job Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 leading-relaxed">
                  {job.description}
                </p>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-slate-900">
                  Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {job.requirements?.map((requirement, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-slate-700">{requirement}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-slate-900">
                  About {job.company?.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 mb-4">
                  {job.company?.description}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-slate-600">
                    <MapPin className="h-4 w-4" />
                    <span>{job.company?.location}</span>
                  </div>
                  {job.company?.website && (
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Visit Website</span>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-slate-900">
                  Job Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Salary</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatSalary(job.salary)}/year
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Experience</span>
                  </div>
                  <span className="font-medium text-slate-900">
                    {getExperienceText(job.experienceLevel)}
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Job Type</span>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-slate-100 text-slate-700"
                  >
                    {job.jobType}
                  </Badge>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Posted</span>
                  </div>
                  <span className="text-sm text-slate-600">
                    {formatDate(job.createdAt)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Quick Apply */}
            <Card className="bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg">Ready to Apply?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 mb-4 text-sm">
                  Don't miss out on this opportunity. Apply now and take the
                  next step in your career.
                </p>
                <Button
                  className="w-full bg-white text-slate-900 hover:bg-slate-100"
                  onClick={handleApply}
                  disabled={isApplying}
                >
                  {isApplying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Applying...
                    </>
                  ) : (
                    "Apply Now"
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Skills Tags */}
            {job.requirements && job.requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900">
                    Required Skills
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.requirements.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="border-slate-300 text-slate-700"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
