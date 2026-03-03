import { useAuth } from "@/context/AuthContext";
import { useComplaints, useUpdateComplaintStatus } from "@/hooks/use-complaints";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function AuthorityDashboard() {
  const { user } = useAuth();
  const { data: complaints, isLoading, error } = useComplaints();
  const { mutate: updateStatus, isPending } = useUpdateComplaintStatus();

  const pendingComplaints =
    complaints?.filter((c) => c.status === "pending") ?? [];

  if (!user || !["authority", "admin"].includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        You must be an authority or admin to view this page.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-red-600">
        Failed to load complaints.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Authority Panel
        </h1>
        <p className="text-sm text-muted-foreground">
          Review complaints and update their status based on AI-prioritized urgency.
        </p>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Pending Complaints</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2 pr-4">ID</th>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Location</th>
                    <th className="py-2 pr-4">Created</th>
                    <th className="py-2 pr-4">Urgency</th>
                    <th className="py-2 pr-4">Priority</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingComplaints.map((c) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <td className="py-2 pr-4">{c.id}</td>
                      <td className="py-2 pr-4 max-w-xs truncate">{c.title}</td>
                      <td className="py-2 pr-4">{c.location}</td>
                      <td className="py-2 pr-4">
                        {c.createdAt ? format(new Date(c.createdAt), "PP") : "-"}
                      </td>
                      <td className="py-2 pr-4 capitalize">
                        {c.urgency || "low"}
                      </td>
                      <td className="py-2 pr-4">
                        {(c.priorityScore || 0).toFixed(1)}
                      </td>
                      <td className="py-2 pr-4">
                        <Select
                          defaultValue={c.status}
                          onValueChange={(val) =>
                            updateStatus({ id: c.id, status: val })
                          }
                          disabled={isPending}
                        >
                          <SelectTrigger className="w-32 h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="in_progress">
                              In Progress
                            </SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


