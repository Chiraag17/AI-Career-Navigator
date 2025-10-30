import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Resource {
  name: string;
  link: string;
}

interface Phase {
  level: string;
  skills: string[];
  resources: Resource[];
  timeline?: string;
}

interface RoadmapDisplayProps {
  roadmap: Phase[];
  roadmapId: string;
}

const RoadmapDisplay = ({ roadmap, roadmapId }: RoadmapDisplayProps) => {
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string>("");

  useEffect(() => {
    loadProgress();
  }, [roadmapId]);

  const loadProgress = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    setUserId(user.id);

    const { data } = await supabase
      .from("progress")
      .select("completed_items")
      .eq("user_id", user.id)
      .eq("roadmap_id", roadmapId)
      .single();

    if (data?.completed_items && Array.isArray(data.completed_items)) {
      setCompletedItems(new Set(data.completed_items as string[]));
    }
  };

  const toggleItem = async (itemId: string) => {
    const newCompleted = new Set(completedItems);
    if (newCompleted.has(itemId)) {
      newCompleted.delete(itemId);
    } else {
      newCompleted.add(itemId);
    }
    setCompletedItems(newCompleted);

    const totalItems = roadmap.reduce((acc, phase) => acc + phase.skills.length, 0);
    const progressPercentage = (newCompleted.size / totalItems) * 100;

    const { error } = await supabase
      .from("progress")
      .upsert({
        user_id: userId,
        roadmap_id: roadmapId,
        completed_items: Array.from(newCompleted),
        progress_percentage: progressPercentage,
      });

    if (error) {
      toast.error("Failed to save progress");
    }
  };

  const getLevelColor = (level: string) => {
    const lower = level.toLowerCase();
    if (lower.includes("beginner")) return "bg-success/10 text-success border-success/20";
    if (lower.includes("intermediate")) return "bg-primary/10 text-primary border-primary/20";
    if (lower.includes("advanced")) return "bg-accent/10 text-accent border-accent/20";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="space-y-6">
      {roadmap.map((phase, phaseIndex) => {
        const phaseCompleted = phase.skills.every((skill) => 
          completedItems.has(`${phaseIndex}-${skill}`)
        );

        return (
          <Card key={phaseIndex} className="shadow-soft border-2 relative overflow-hidden">
            {phaseCompleted && (
              <div className="absolute top-4 right-4">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
            )}
            <CardHeader>
              <div className="flex items-center gap-3">
                <Badge className={`${getLevelColor(phase.level)} border`}>
                  {phase.level}
                </Badge>
                {phase.timeline && (
                  <span className="text-sm text-muted-foreground">{phase.timeline}</span>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3 text-lg">Skills to Learn</h3>
                <div className="space-y-2">
                  {phase.skills.map((skill, skillIndex) => {
                    const itemId = `${phaseIndex}-${skill}`;
                    return (
                      <div key={skillIndex} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                        <Checkbox
                          checked={completedItems.has(itemId)}
                          onCheckedChange={() => toggleItem(itemId)}
                        />
                        <span className={completedItems.has(itemId) ? "line-through text-muted-foreground" : ""}>
                          {skill}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {phase.resources && phase.resources.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Recommended Resources</h3>
                  <div className="grid gap-2">
                    {phase.resources.map((resource, resIndex) => (
                      <a
                        key={resIndex}
                        href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 rounded-lg bg-gradient-card border hover:shadow-soft transition-all group"
                      >
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="group-hover:text-primary transition-colors">{resource.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default RoadmapDisplay;