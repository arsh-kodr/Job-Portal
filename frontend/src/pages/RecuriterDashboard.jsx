import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function RecruiterDashboard() {
  const stats = [
    { title: "Active Jobs", value: 12 },
    { title: "Total Applications", value: 350 },
    { title: "Candidates Shortlisted", value: 45 },
    { title: "AI Match Accuracy", value: "92%" },
  ];

  const jobs = [
    { title: "Frontend Developer", applications: 120 },
    { title: "Backend Engineer", applications: 80 },
    { title: "Data Analyst", applications: 50 },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Recruiter Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, idx) => (
          <Card key={idx}>
            <CardContent className="p-4 text-center">
              <h3 className="text-xl font-bold">{stat.value}</h3>
              <p className="text-gray-600 text-sm">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Jobs */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Recent Job Postings</h2>
        <div className="space-y-2">
          {jobs.map((job, idx) => (
            <Card key={idx}>
              <CardContent className="p-4 flex justify-between">
                <div>
                  <h3 className="font-medium">{job.title}</h3>
                  <p className="text-sm text-gray-500">{job.applications} Applications</p>
                </div>
                <Button variant="outline" size="sm">View</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button>Post Job</Button>
        <Button variant="outline">View Analytics</Button>
      </div>
    </div>
  );
}
