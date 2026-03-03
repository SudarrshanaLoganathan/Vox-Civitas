import { useEvaluation, useStats } from "@/hooks/use-complaints";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";
import { Loader2, Zap, Target, BarChart3, Binary } from "lucide-react";

export default function Evaluation() {
  const { data: metrics, isLoading, error } = useEvaluation();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-[calc(100vh-4rem)] gap-2">
        <p className="text-sm text-red-600 font-medium">
          Failed to load evaluation metrics.
        </p>
        <p className="text-xs text-slate-500">
          This project&apos;s AI prioritization accuracy details are temporarily unavailable.
        </p>
      </div>
    );
  }

  if (!metrics) return null;

  const comparisonData = [
    { name: 'Accuracy', Baseline: metrics.baselineAccuracy * 100, Proposed: metrics.accuracy * 100 },
    { name: 'Precision', Baseline: metrics.baselinePrecision * 100, Proposed: metrics.precision * 100 },
  ];

  const confusionMatrix = JSON.parse(metrics.confusionMatrix);
  const labels = ['High', 'Med', 'Low'];

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Academic Evaluation</h1>
          <p className="text-muted-foreground mt-1">Performance metrics and baseline comparisons</p>
        </div>

        {/* Primary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Accuracy" value={`${(metrics.accuracy * 100).toFixed(1)}%`} icon={Target} color="text-blue-600" bg="bg-blue-50" />
          <MetricCard title="Precision" value={`${(metrics.precision * 100).toFixed(1)}%`} icon={Zap} color="text-orange-600" bg="bg-orange-50" />
          <MetricCard title="Recall" value={`${(metrics.recall * 100).toFixed(1)}%`} icon={BarChart3} color="text-green-600" bg="bg-green-50" />
          <MetricCard title="F1-Score" value={`${(metrics.f1Score * 100).toFixed(1)}%`} icon={Binary} color="text-purple-600" bg="bg-purple-50" />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Baseline vs Proposed */}
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Baseline vs Proposed</CardTitle>
              <CardDescription>Performance improvement over rule-based system</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <XAxis dataKey="name" />
                  <YAxis unit="%" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Baseline" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Proposed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Confusion Matrix */}
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Confusion Matrix</CardTitle>
              <CardDescription>Predicted vs Actual priority labels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-1"></div>
                {labels.map(l => <div key={l} className="text-center text-xs font-bold text-muted-foreground">{l} (Pred)</div>)}
                
                {labels.map((l, i) => (
                  <>
                    <div key={`row-${l}`} className="flex items-center text-xs font-bold text-muted-foreground">{l} (Actual)</div>
                    {confusionMatrix[i].map((val: number, j: number) => {
                      const max = Math.max(...confusionMatrix.flat());
                      const intensity = val / max;
                      return (
                        <div 
                          key={`${i}-${j}`} 
                          className="aspect-square flex items-center justify-center rounded-md font-bold text-sm border border-white/20"
                          style={{ backgroundColor: `rgba(59, 130, 246, ${intensity})`, color: intensity > 0.5 ? 'white' : 'black' }}
                        >
                          {val}
                        </div>
                      );
                    })}
                  </>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color, bg }: { title: string, value: string, icon: any, color: string, bg: string }) {
  return (
    <Card className="border-none shadow-md">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-3 rounded-lg ${bg} ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-xl font-bold">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
