import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Building2,
} from "lucide-react";
import { getMyApplications } from "@/redux/application";
import { format } from "date-fns";

const AppliedJobs = () => {
  const dispatch = useDispatch();
  const { applications, loading, error } = useSelector(
    (state) => state.application
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      dispatch(getMyApplications());
    }
  }, [dispatch, user]);

  const getStatusBadge = (status) => {
    const map = {
      pending: {
        label: "Pending",
        variant: "outline",
        icon: <Clock className="h-3 w-3 mr-1" />,
      },
      accepted: {
        label: "Accepted",
        variant: "default",
        icon: <CheckCircle className="h-3 w-3 mr-1" />,
      },
      rejected: {
        label: "Rejected",
        variant: "destructive",
        icon: <XCircle className="h-3 w-3 mr-1" />,
      },
      interview: {
        label: "Interview",
        variant: "secondary",
        icon: <Briefcase className="h-3 w-3 mr-1" />,
      },
    };
    const { label, variant, icon } =
      map[status] || { label: "Unknown", variant: "outline" };
    return (
      <Badge variant={variant} className="flex items-center px-2 py-1">
        {icon}
        {label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500 text-center">{error}</p>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">My Applications</h1>
      <p className="text-muted-foreground mb-6">
        Track the status of your applied jobs
      </p>

      {applications?.length === 0 ? (
        <Card className="p-6 text-center">
          <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <h3 className="text-lg font-medium">No applications yet</h3>
          <p className="text-muted-foreground mb-4">
            You haven’t applied to any jobs yet. Start applying to see them here.
          </p>
          <Button>Browse Jobs</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications?.map((app) => (
            <Card key={app._id} className="hover:shadow-md transition-shadow">
              {/* Job header */}
              <CardHeader className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">
                    {app.job?.title || "Untitled Job"}
                  </CardTitle>
                  <p className="text-muted-foreground text-sm flex items-center gap-2 mt-1">
                    <Building2 className="h-4 w-4" />
                    {app.job?.company?.name || "Company not specified"}
                  </p>
                </div>
                {getStatusBadge(app.status)}
              </CardHeader>

              {/* Job details */}
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    {app.job?.location || "Location not specified"}
                  </div>
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    {app.job?.salary
                      ? `$${app.job.salary.toLocaleString()}/year`
                      : "Salary not specified"}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    Applied on {format(new Date(app.createdAt), "MMM d, yyyy")}
                  </div>
                </div>

                {/* Job type + experience */}
                <div className="flex flex-wrap gap-3">
                  <Badge variant="secondary">{app.job?.jobType}</Badge>
                  {app.job?.experienceLevel && (
                    <Badge variant="outline">
                      {app.job.experienceLevel}+ years exp
                    </Badge>
                  )}
                  {app.job?.position && (
                    <Badge variant="outline">
                      {app.job.position} position
                      {app.job.position > 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>

                {/* Description */}
                {app.job?.description && (
                  <div>
                    <h4 className="font-medium flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4" />
                      Description
                    </h4>
                    <p className="text-gray-700 text-sm">
                      {app.job.description}
                    </p>
                  </div>
                )}

                {/* Requirements */}
                {app.job?.requirements?.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Requirements</h4>
                    <div className="flex flex-wrap gap-2">
                      {app.job.requirements.map((skill, idx) => (
                        <Badge key={idx} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Applicant */}
                <div className="flex items-center gap-2 pt-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm">
                    Applied by <b>{app.applicant?.fullname}</b>
                  </span>
                </div>

                {/* Feedback (if rejected) */}
                {app.status === "rejected" && app.feedback && (
                  <div className="p-3 bg-red-50 rounded-md text-sm text-red-700">
                    <p className="font-medium">Feedback:</p>
                    <p>{app.feedback}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppliedJobs;
