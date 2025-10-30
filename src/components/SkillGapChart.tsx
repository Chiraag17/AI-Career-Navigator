import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface SkillGapChartProps {
  currentSkills: string[];
  roadmap: any[];
}

const SkillGapChart = ({ currentSkills, roadmap }: SkillGapChartProps) => {
  const allRequiredSkills = roadmap.reduce((acc, phase) => {
    return [...acc, ...phase.skills];
  }, []);

  const uniqueRequired = Array.from(new Set(allRequiredSkills));
  const skillsHave = currentSkills.length;
  const skillsNeed = uniqueRequired.length;
  const skillsGap = skillsNeed - skillsHave;
  const progressPercentage = (skillsHave / skillsNeed) * 100;

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-2xl">Skill Gap Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex justify-between mb-2 text-sm">
            <span className="text-muted-foreground">Current Progress</span>
            <span className="font-semibold">{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} className="h-3" />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-success/10 border border-success/20">
            <div className="text-3xl font-bold text-success">{skillsHave}</div>
            <div className="text-sm text-muted-foreground mt-1">Skills You Have</div>
          </div>
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="text-3xl font-bold text-primary">{skillsGap}</div>
            <div className="text-sm text-muted-foreground mt-1">Skills to Learn</div>
          </div>
          <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
            <div className="text-3xl font-bold text-accent">{skillsNeed}</div>
            <div className="text-sm text-muted-foreground mt-1">Total Required</div>
          </div>
        </div>

        {currentSkills.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Your Current Skills</h3>
            <div className="flex flex-wrap gap-2">
              {currentSkills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-success/10 text-success rounded-full text-sm border border-success/20">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SkillGapChart;