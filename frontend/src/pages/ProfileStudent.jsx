import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateProfile, uploadResumeAI } from "@/redux/authSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const ProfileStudent = () => {
  const dispatch = useDispatch();
  const { user, loading, resumeUploading } = useSelector((state) => state.auth);
  console.log(user);

  const [editMode, setEditMode] = useState(false);

  // local state for editing
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [file, setFile] = useState(null);

  // AI resume upload local state
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    if (user) {
      setFullname(user.fullname || "");
      setEmail(user.email || "");
      setPhoneNumber(user.phoneNumber || "");
      setBio(user.profile?.bio || "");
      setSkills(user.profile?.skills?.join(",") || "");
    }
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("fullname", fullname);
    formData.append("email", email);
    formData.append("phoneNumber", phoneNumber);
    formData.append("bio", bio);
    formData.append("skills", skills);
    if (file) formData.append("file", file);

    dispatch(updateProfile(formData)).then(() => {
      setEditMode(false); // switch back after update
    });
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      toast.error("Please select a PDF resume to upload");
      return;
    }
    if (resumeFile.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }
    try {
      const resultAction = await dispatch(uploadResumeAI(resumeFile));
      if (uploadResumeAI.fulfilled.match(resultAction)) {
        toast.success("Resume uploaded and processed successfully");
        setResumeFile(null);
      } else {
        const msg = resultAction.payload || "Failed to upload resume";
        toast.error(msg);
      }
    } catch (err) {
      toast.error("Failed to upload resume");
    }
  };

  if (!user) return <p className="text-center mt-10">Loading profile...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      {!editMode ? (
        // Profile View
        <Card className="shadow-lg rounded-2xl">
          <CardHeader className="flex flex-col items-center">
            <Avatar className="w-24 h-24">
              <AvatarImage
                src={user.profile?.profilePhoto}
                alt={user.fullname}
              />
              <AvatarFallback className="text-xl">
                {user.fullname?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="mt-3 text-2xl font-bold capitalize">
              {user.fullname}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{user.role}</p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border rounded-xl">
                <p className="text-sm font-semibold text-muted-foreground">
                  Email
                </p>
                <p>{user.email}</p>
              </div>
              <div className="p-4 border rounded-xl">
                <p className="text-sm font-semibold text-muted-foreground">
                  Phone
                </p>
                <p>{user.phoneNumber}</p>
              </div>
            </div>

            <div className="p-4 border rounded-xl">
              <p className="text-sm font-semibold text-muted-foreground">Bio</p>
              <p>{user.profile?.bio || "No bio yet"}</p>
            </div>

            {/* Resume Section */}
            <div className="p-4 border rounded-xl space-y-3">
              <p className="text-sm font-semibold text-muted-foreground mb-1">
                Resume
              </p>
              {user.profile?.resume ? (
                <div className="flex items-center justify-between">
                  <p className="text-sm">
                    {user.profile?.resumeOriginalName || "Download Resume"}
                  </p>
                  <a
                    href={user.profile.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm font-medium"
                  >
                    View/Download
                  </a>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No resume uploaded
                </p>
              )}

              {/* AI Resume Upload Controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2">
                <Input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
                <Button
                  type="button"
                  onClick={handleResumeUpload}
                  disabled={resumeUploading}
                >
                  {resumeUploading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="animate-spin w-4 h-4" />
                      Uploading...
                    </span>
                  ) : (
                    "Upload Resume with AI"
                  )}
                </Button>
                {resumeFile && (
                  <span className="text-xs text-muted-foreground break-all">
                    {resumeFile.name}
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-muted-foreground mb-2">
                Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {user.profile?.skills?.length > 0 ? (
                  user.profile.skills.map((skill, idx) => (
                    <Badge key={idx} variant="secondary" className="px-3 py-1">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No skills added yet
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-center">
              <Button onClick={() => setEditMode(true)}>Update Profile</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        // Edit Mode (Update Form)
        <Card className="shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">Update Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            <div>
              <Label>Bio</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <div>
              <Label>Skills (comma separated)</Label>
              <Input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>
            <div>
              <Label>Upload Profile Photo / Resume</Label>
              <Input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="animate-spin w-4 h-4 mr-2" />
                ) : (
                  "Save Changes"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

export default ProfileStudent;
