import React, { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Home,
  User,
  FileText,
  Briefcase,
  ClipboardList,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { getAllJobs } from "@/redux/jobSlice";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const jobs = useSelector((state) => state.job.allJobs);
  const dispatch = useDispatch();
console.log(jobs);
  useEffect(() => {
    dispatch(getAllJobs());
  }, [dispatch]);

  const totalApplications = jobs?.reduce((acc, job) => acc + job.applications.length, 0);

  const menuItems = [
    { name: "Dashboard", icon: <Home size={18} />, active: true },
    { name: "Profile", icon: <User size={18} /> },
    { name: "Resume", icon: <FileText size={18} /> },
    { name: "Jobs", icon: <Briefcase size={18} /> },
    { name: "Applications", icon: <ClipboardList size={18} /> },
  ];

  const stats = [
    { title: "Applications Sent", value: totalApplications },
    { title: "Interview Invites", value: 8 },
    { title: "Profile Views", value: 120 },
    { title: "Profile Completion", value: `${user.fullname.length > 0 ? 100 : 0}%` },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">
            Your Profile {user.fullname}
          </h2>
          <Progress
            value={user.fullname.length > 0 ? 100 : 0}
            className="h-2"
          />
          <p className="text-sm text-gray-500 mt-1">
            {user.fullname.length > 0 ? 100 : 0}% Complete
          </p>
        </div>
        <nav className="space-y-2">
          {menuItems.map((item, idx) => (
            <button
              onClick={() =>
                navigate(item.name.toLowerCase().split(" ").join("-"))
              }
              key={idx}
              className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg transition ${
                item.active
                  ? "bg-blue-100 text-blue-600 font-medium"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-6">
          Welcome back, {user.fullname} 👋
        </h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, idx) => (
            <Card key={idx} className="shadow-sm">
              <CardContent className="p-4 text-center">
                <h3 className="text-xl font-bold">{stat.value}</h3>
                <p className="text-gray-600 text-sm">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* AI Recommended Jobs */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            AI Recommended Jobs 💡
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs?.map((job) => (
              <Card
                key={job._id}
                className="shadow-sm hover:shadow-md transition rounded-2xl"
              >
                <CardContent className="p-4">
                  {/* Job Info */}
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  <p className="text-gray-600">{job.company?.name}</p>
                  <p className="text-gray-500 text-sm">{job.location}</p>
                  <p className="text-gray-500 text-sm mb-2">
                    {job.jobType}
                  </p>
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {job.description}
                  </p>

                  {/* Salary + Experience */}
                  <div className="flex justify-between text-sm text-gray-700 mt-3">
                    <span>💰 {job.salary} INR</span>
                    <span>🎓 Exp: {job.experienceLevel}+ yrs</span>
                  </div>

                  {/* Requirements */}
                  <div className="mt-3">
                    <p className="text-xs text-gray-400">Requirements:</p>
                    <ul className="flex flex-wrap gap-2 mt-1">
                      {job.requirements?.map((req, i) => (
                        <li
                          key={i}
                          className="text-xs bg-gray-100 px-2 py-1 rounded-md"
                        >
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Applicants */}
                  {/* <div className="mt-4">
                    <p className="text-xs text-gray-400">
                      Applicants: {job.applications?.length || 0}
                    </p>

                    {job.applications?.map((app) => (
                      <div
                        key={app._id}
                        className="text-xs text-gray-600 border rounded-md p-2 mt-2"
                      >
                        <p>
                          <strong>{app.applicant?.fullname}</strong> (
                          {app.status})
                        </p>
                        <p>Email: {app.applicant?.email}</p>
                        <p>
                          Skills:{" "}
                          {app.applicant?.profile?.skills.join(", ")}
                        </p>
                        <a
                          href={app.applicant?.profile?.resume}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 underline"
                        >
                          View Resume
                        </a>
                      </div>
                    ))}
                  </div> */}

                  <Button className="mt-4 w-full">Apply Now</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
