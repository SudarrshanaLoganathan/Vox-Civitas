import { useStats } from "@/hooks/use-complaints";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Loader2, TrendingUp, AlertTriangle, CheckCircle2, ThumbsUp } from "lucide-react";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Dashboard() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!stats) return null;

  const categoryData = Object.entries(stats.byCategory).map(([name, value]) => ({ name, value }));
  const statusData = Object.entries(stats.byStatus).map(([name, value]) => ({ name, value }));
  const sentimentScore = Math.round(stats.avgSentiment * 100);

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Civic Overview</h1>
          <p className="text-muted-foreground mt-1">Real-time analytics and community insights</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Reports" 
            value={stats.total} 
            icon={TrendingUp} 
            color="text-blue-600" 
            bg="bg-blue-50"
          />
          <StatCard 
            title="Resolved" 
            value={stats.byStatus['resolved'] || 0} 
            icon={CheckCircle2} 
            color="text-green-600" 
            bg="bg-green-50"
          />
          <StatCard 
            title="Pending Review" 
            value={stats.byStatus['pending'] || 0} 
            icon={AlertTriangle} 
            color="text-yellow-600" 
            bg="bg-yellow-50"
          />
          <StatCard 
            title="Avg Sentiment" 
            value={`${sentimentScore > 0 ? '+' : ''}${sentimentScore}%`} 
            icon={ThumbsUp} 
            color="text-purple-600" 
            bg="bg-purple-50"
          />
        </div>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Complaints by Category</CardTitle>
              <CardDescription>Distribution of reported issues</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Status Breakdown</CardTitle>
              <CardDescription>Current state of all reports</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: { title: string, value: string | number, icon: any, color: string, bg: string }) {
  return (
    <Card className="border-none shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-4 rounded-xl ${bg} ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold font-display">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
