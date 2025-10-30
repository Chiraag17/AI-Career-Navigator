import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sparkles, Target, TrendingUp, BookOpen } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <nav className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-hero rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">AI Career Navigator</span>
          </div>
          <Button onClick={() => navigate("/auth")}>Get Started</Button>
        </div>
      </nav>

      <main>
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-hero bg-clip-text text-transparent leading-tight">
              Plan Your AI-Powered Career Path
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Get personalized learning roadmaps, skill recommendations, and track your progress with your AI career mentor
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Button 
                size="lg" 
                onClick={() => navigate("/auth")}
                className="shadow-elegant text-lg px-8"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Free
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="p-8 rounded-2xl bg-gradient-card shadow-soft border border-border/50 hover:shadow-elegant transition-shadow">
              <div className="w-14 h-14 bg-gradient-hero rounded-xl flex items-center justify-center mb-4">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Personalized Roadmaps</h3>
              <p className="text-muted-foreground">
                AI-generated learning paths tailored to your goals, experience, and interests
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-card shadow-soft border border-border/50 hover:shadow-elegant transition-shadow">
              <div className="w-14 h-14 bg-gradient-hero rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Track Your Progress</h3>
              <p className="text-muted-foreground">
                Visual dashboards showing your skill development and completion status
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-card shadow-soft border border-border/50 hover:shadow-elegant transition-shadow">
              <div className="w-14 h-14 bg-gradient-hero rounded-xl flex items-center justify-center mb-4">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Curated Resources</h3>
              <p className="text-muted-foreground">
                Recommended courses, tutorials, and materials for each skill level
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-3xl mx-auto p-12 rounded-3xl bg-gradient-hero shadow-elegant">
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join thousands of professionals building their dream careers with AI guidance
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate("/auth")}
              className="shadow-soft text-lg px-8"
            >
              Get Your Free Roadmap
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
