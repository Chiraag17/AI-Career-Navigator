import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Sparkles, LogOut, User } from "lucide-react";
import RoadmapDisplay from "@/components/RoadmapDisplay";
import SkillGapChart from "@/components/SkillGapChart";

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [roadmap, setRoadmap] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    loadProfile(user.id);
    loadRoadmap(user.id);
  };

  const loadProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error loading profile:", error);
      return;
    }

    if (!data.career_goal) {
      navigate("/profile-setup");
      return;
    }

    setProfile(data);
  };

  const loadRoadmap = async (userId: string) => {
    const { data } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setRoadmap(data);
    }
  };

  const generateRoadmap = async () => {
    if (!profile) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-roadmap", {
        body: {
          education: profile.education_level,
          interests: profile.interests,
          careerGoal: profile.career_goal,
          currentSkills: profile.current_skills,
        },
      });

      if (error) throw error;

      const { data: newRoadmap, error: insertError } = await supabase
        .from("roadmaps")
        .insert({
          user_id: profile.id,
          phases: data.phases,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setRoadmap(newRoadmap);
      toast.success("Your personalized roadmap is ready!");
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-hero rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">AI Career Navigator</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {profile.name}!</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => navigate("/profile-setup")}>
              <User className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-2xl">Your Career Goal</CardTitle>
            <CardDescription className="text-base">{profile.career_goal}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2 text-sm text-muted-foreground">Education</h3>
                <p>{profile.education_level}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-sm text-muted-foreground">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests?.map((interest: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {!roadmap ? (
          <Card className="shadow-elegant border-2 border-primary/20">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-gradient-hero rounded-2xl flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Generate Your AI Roadmap</CardTitle>
              <CardDescription className="text-base">
                Let AI create a personalized learning path tailored to your goals
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-8">
              <Button 
                size="lg" 
                onClick={generateRoadmap} 
                disabled={loading}
                className="shadow-elegant"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate My Roadmap
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <SkillGapChart 
              currentSkills={profile.current_skills || []}
              roadmap={roadmap.phases}
            />
            <RoadmapDisplay roadmap={roadmap.phases} roadmapId={roadmap.id} />
            <div className="flex justify-center">
              <Button 
                variant="outline" 
                onClick={generateRoadmap} 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  "Regenerate Roadmap"
                )}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;