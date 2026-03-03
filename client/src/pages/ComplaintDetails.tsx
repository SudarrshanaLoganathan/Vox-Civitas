import { useComplaint, useUpdateComplaintStatus, useDeleteComplaint } from "@/hooks/use-complaints";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, MapPin, Clock, Trash2, BrainCircuit, AlertCircle, Info } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ComplaintDetails() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const complaintId = parseInt(id || "0");
  const { user } = useAuth();
  const { data: complaint, isLoading } = useComplaint(complaintId);
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateComplaintStatus();
  const { mutate: deleteComplaint, isPending: isDeleting } = useDeleteComplaint();

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  if (!complaint) {
    return <div className="h-screen flex items-center justify-center text-muted-foreground">Complaint not found</div>;
  }

  const handleDelete = () => {
    deleteComplaint(complaintId, {
      onSuccess: () => navigate("/tracking"),
    });
  };

  const getUrgencyColor = (urgency: string | null) => {
    switch (urgency?.toLowerCase()) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-orange-100 text-orange-800 border-orange-200";
      default: return "bg-green-100 text-green-800 border-green-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => window.history.back()} className="mb-4 pl-0 hover:pl-2 transition-all">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to list
        </Button>

        <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold text-slate-900">{complaint.title}</h1>
            <div className="flex items-center gap-4 text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {complaint.location}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {format(new Date(complaint.createdAt!), "PPp")}</span>
            </div>
          </div>
          
          <div className="flex gap-2">
             <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" title="Delete Complaint">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the complaint report.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="shadow-sm border-border/60">
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed text-slate-700">{complaint.description}</p>
              </CardContent>
            </Card>

            <Card className="shadow-md border-primary/20 bg-gradient-to-br from-white to-blue-50/30 overflow-hidden">
              <CardHeader className="pb-3 border-b bg-white/50">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <BrainCircuit className="w-5 h-5" /> AI Analysis & Explainability
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <AnalysisItem label="Category" value={complaint.category || "N/A"} />
                  <AnalysisItem 
                    label="Urgency" 
                    value={complaint.urgency || "Low"} 
                    className={getUrgencyColor(complaint.urgency)} 
                  />
                  <AnalysisItem 
                    label="Sentiment" 
                    value={complaint.sentimentLabel || "Neutral"} 
                    subValue={`${Math.round((complaint.sentimentScore || 0) * 100)}%`}
                  />
                  <AnalysisItem 
                    label="Priority Score" 
                    value={(complaint.priorityScore || 0).toFixed(1)} 
                    subValue="/ 10"
                  />
                </div>

                {/* Explainability Panel */}
                <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                      <Info className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-blue-900 mb-1">Priority Explanation</h4>
                      <p className="text-blue-800 text-sm leading-relaxed">
                        {complaint.priorityReason || "Analysis in progress... AI evaluates sentiment patterns, urgency keywords, and historical frequency to determine prioritization."}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Status Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Current Status</label>
                  <Select 
                    defaultValue={complaint.status} 
                    onValueChange={(val) => updateStatus({ id: complaintId, status: val })}
                    disabled={isUpdating || !user || !["admin", "authority"].includes(user.role)}
                  >
                    <SelectTrigger className="w-full">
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
                
                <div className="pt-4 border-t text-sm text-muted-foreground">
                  <p>Last updated: {format(new Date(complaint.updatedAt!), "PP")}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalysisItem({ label, value, subValue, className }: { label: string, value: string, subValue?: string, className?: string }) {
  return (
    <div className="bg-white/60 p-3 rounded-lg border border-slate-100">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <Badge variant="secondary" className={cn("text-sm font-bold px-2 py-0.5", className)}>
          {value}
        </Badge>
        {subValue && <span className="text-xs text-muted-foreground">{subValue}</span>}
      </div>
    </div>
  );
}
