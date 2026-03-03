import { useComplaints, useUpdateComplaintStatus, useAssignComplaint } from "@/hooks/use-complaints";
import { ComplaintCard } from "@/components/ComplaintCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Loader2, FilterX, AlertCircle, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { type Complaint } from "@shared/schema";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useUsers } from "@/hooks/use-users";

export default function Tracking() {
  const { user } = useAuth();
  const { data: complaints, isLoading } = useComplaints();
  const { mutate: updateStatus } = useUpdateComplaintStatus();
  const { mutate: assignComplaint } = useAssignComplaint();
  const { data: users } = useUsers();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredComplaints = complaints?.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || c.category === categoryFilter;

    // For authorities, show only complaints assigned to them
    const matchesAssignee =
      !user || user.role !== "authority"
        ? true
        : c.assignedToUsername === user.username;

    return matchesSearch && matchesStatus && matchesCategory && matchesAssignee;
  });

  // Authority View: Top 5 Urgent Issues
  const urgentIssues = complaints
    ?.filter(c => c.status !== 'resolved')
    .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
    .slice(0, 5) || [];

  const categories = Array.from(new Set(complaints?.map(c => c.category).filter(Boolean)));

  const getPriorityColor = (score: number) => {
    if (score >= 7) return "bg-red-500 text-white";
    if (score >= 4) return "bg-orange-500 text-white";
    return "bg-green-500 text-white";
  };

  const getPriorityLabel = (score: number) => {
    if (score >= 7) return "High";
    if (score >= 4) return "Medium";
    return "Low";
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Authority View: Urgent Issues */}
        {urgentIssues.length > 0 && (
          <Card className="border-red-100 bg-red-50/30">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-red-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" /> Authority View: Urgent Issues
                </CardTitle>
                <p className="text-sm text-red-700/70">Top 5 issues requiring immediate attention</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {urgentIssues.map(issue => (
                  <Link key={issue.id} href={`/complaints/${issue.id}`}>
                    <a className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-100 hover:shadow-md transition-all group">
                      <div className="flex items-center gap-3">
                        <Badge className={getPriorityColor(issue.priorityScore || 0)}>
                          {getPriorityLabel(issue.priorityScore || 0)}
                        </Badge>
                        <span className="font-medium text-slate-900 group-hover:text-primary transition-colors">{issue.title}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="hidden sm:inline">{issue.category}</span>
                        <Badge variant="outline" className="bg-white">Score: {(issue.priorityScore || 0).toFixed(1)}</Badge>
                      </div>
                    </a>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">Track Reports</h1>
            <p className="text-muted-foreground mt-1">Monitor progress and updates on community issues</p>
          </div>
          <div className="text-sm text-muted-foreground bg-white px-4 py-2 rounded-full border shadow-sm">
            Total Records: <span className="font-semibold text-primary">{filteredComplaints?.length || 0}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-border/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search reports..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10 bg-slate-50 border-slate-200"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px] h-10 bg-slate-50">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[180px] h-10 bg-slate-50">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat as string}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(search || statusFilter !== "all" || categoryFilter !== "all") && (
            <Button 
              variant="ghost" 
              onClick={() => { setSearch(""); setStatusFilter("all"); setCategoryFilter("all"); }}
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <FilterX className="w-4 h-4 mr-2" /> Clear
            </Button>
          )}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComplaints?.map((complaint) => (
              <div key={complaint.id} className="space-y-2">
                <ComplaintCard complaint={complaint} />

                {/* Admin assignment controls */}
                {user?.role === "admin" && (
                  <div className="flex items-center justify-between bg-white rounded-lg border px-3 py-2 text-xs">
                    <span className="text-muted-foreground">
                      Assigned to:{" "}
                      <span className="font-semibold">
                        {complaint.assignedToUsername || "Unassigned"}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <Select
                        value={complaint.assignedToUsername || "unassigned"}
                        onValueChange={(val) => {
                          if (val === "unassigned") {
                            // Clear assignment by setting empty string
                            assignComplaint({
                              id: complaint.id,
                              assignedToUsername: "",
                            });
                          } else {
                            assignComplaint({
                              id: complaint.id,
                              assignedToUsername: val,
                            });
                          }
                        }}
                      >
                        <SelectTrigger className="w-40 h-8 text-xs">
                          <SelectValue placeholder="Assign to" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {users
                            ?.filter((u) => u.role === "authority")
                            .map((u) => (
                              <SelectItem key={u.id} value={u.username}>
                                {u.username}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Authority / admin status controls */}
                {user && ["authority", "admin"].includes(user.role) && (
                  <div className="flex items-center justify-between bg-white rounded-lg border px-3 py-2 text-xs">
                    <span className="text-muted-foreground">Status:</span>
                    <Select
                      defaultValue={complaint.status}
                      onValueChange={(val) =>
                        updateStatus({ id: complaint.id, status: val })
                      }
                    >
                      <SelectTrigger className="w-36 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            ))}

            {filteredComplaints?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-white rounded-xl border border-dashed">
                <Search className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-900">No reports found</h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
