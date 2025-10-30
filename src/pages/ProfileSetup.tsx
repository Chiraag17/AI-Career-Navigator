import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Target } from "lucide-react";

const ProfileSetup = () => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [interests, setInterests] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [currentSkills, setCurrentSkills] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    checkProfile();
  }, []);

  const checkProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (data) {
      setName(data.name || "");
      setEducationLevel(data.education_level || "");
      setInterests(data.interests?.join(", ") || "");
      setCareerGoal(data.career_goal || "");
      setCurrentSkills(data.current_skills?.join(", ") || "");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          name,
          education_level: educationLevel,
          interests: interests.split(",").map((i) => i.trim()).filter(Boolean),
          career_goal: careerGoal,
          current_skills: currentSkills.split(",").map((s) => s.trim()).filter(Boolean),
        });

      if (error) throw error;

      toast.success("Profile updated successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-background p-4 py-12">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-elegant">
          <CardHeader className="space-y-3">
            <div className="mx-auto w-16 h-16 bg-gradient-hero rounded-2xl flex items-center justify-center shadow-elegant">
              <Target className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-center">
              Tell Us About Yourself
            </CardTitle>
            <CardDescription className="text-center text-base">
              Help us create your personalized career roadmap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">Education Level *</Label>
                <Input
                  id="education"
                  placeholder="e.g., Bachelor's in Computer Science, High School"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interests">Interests *</Label>
                <Input
                  id="interests"
                  placeholder="e.g., AI, Web Development, Data Science (comma-separated)"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Separate multiple interests with commas
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="goal">Career Goal *</Label>
                <Textarea
                  id="goal"
                  placeholder="e.g., Become a Machine Learning Engineer at a top tech company"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                  required
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Current Skills</Label>
                <Textarea
                  id="skills"
                  placeholder="e.g., Python, JavaScript, SQL (comma-separated)"
                  value={currentSkills}
                  onChange={(e) => setCurrentSkills(e.target.value)}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  List your existing skills, separated by commas
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Saving..." : "Continue to Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileSetup;