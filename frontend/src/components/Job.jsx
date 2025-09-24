// components/Job.jsx
"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Job = ({ job }) => {
    console.log(job);
    const navigate = useNavigate();
  const {
    title,
    description,
    salary,
    location,
    jobType,
    experienceLevel,
    requirements,
    company,
    createdAt,
  } = job || {};

  const companyName = company?.name || company?.companyName || "Company";

  return (
    <Card className="rounded-2xl shadow-sm hover:shadow-md transition">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-xl">{title}</CardTitle>
          {jobType && <Badge variant="secondary">{jobType}</Badge>}
        </div>
        <div className="text-sm text-muted-foreground">{companyName}</div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {description}
        </p>

        <div className="flex flex-wrap gap-4 text-sm">
          {location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
            </div>
          )}
          {typeof experienceLevel !== "undefined" && (
            <div className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              <span>{experienceLevel === 0 ? "Fresher" : `${experienceLevel}+ yrs`}</span>
            </div>
          )}
          {typeof salary !== "undefined" && (
            <div className="flex items-center gap-1">
              <IndianRupee className="w-4 h-4" />
              <span>{salary?.toLocaleString?.("en-IN") ?? salary}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          {requirements && (
            <div className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              <span>{requirements.slice(0,2, " ")}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="text-xs text-muted-foreground">
            {createdAt ? new Date(createdAt).toLocaleDateString() : ""}
          </div>
          <div className="flex items-center gap-2">

          <Button onClick={() => navigate(`/jobs/${job._id}`)} variant="outline">View Details</Button>
          <Button onClick={() => navigate(`/jobs/${job._id}`)}>Apply</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default Job;
