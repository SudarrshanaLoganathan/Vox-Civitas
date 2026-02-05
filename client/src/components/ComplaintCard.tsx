import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Complaint } from "@shared/schema";
import { MapPin, AlertCircle, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface ComplaintCardProps {
  complaint: Complaint;
}

export function ComplaintCard({ complaint }: ComplaintCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved": return "bg-green-100 text-green-700 hover:bg-green-100";
      case "in_progress": return "bg-blue-100 text-blue-700 hover:bg-blue-100";
      case "rejected": return "bg-red-100 text-red-700 hover:bg-red-100";
      default: return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
    }
  };

  const getUrgencyColor = (urgency: string | null) => {
    switch (urgency) {
      case "high": return "text-red-600 bg-red-50 border-red-200";
      case "medium": return "text-orange-600 bg-orange-50 border-orange-200";
      default: return "text-slate-600 bg-slate-50 border-slate-200";
    }
  };

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 border-border/50 bg-white">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg font-display leading-tight group-hover:text-primary transition-colors">
              {complaint.title}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              <span>{complaint.location}</span>
            </div>
          </div>
          <Badge variant="secondary" className={cn("capitalize px-3 py-1", getStatusColor(complaint.status))}>
            {complaint.status.replace("_", " ")}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
          {complaint.description}
        </p>
        
        {/* AI Badges */}
        <div className="flex flex-wrap gap-2 mb-2">
          {complaint.category && (
            <Badge variant="outline" className="text-xs bg-slate-50">
              {complaint.category}
            </Badge>
          )}
          {complaint.urgency && (
            <Badge variant="outline" className={cn("text-xs capitalize border", getUrgencyColor(complaint.urgency))}>
              {complaint.urgency} Urgency
            </Badge>
          )}
          {complaint.sentimentLabel && (
            <Badge variant="outline" className="text-xs capitalize bg-slate-50">
              Sentiment: {complaint.sentimentLabel}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex justify-between items-center text-xs text-muted-foreground border-t bg-slate-50/50 p-4">
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {formatDistanceToNow(new Date(complaint.createdAt!), { addSuffix: true })}
        </div>
        
        <Link href={`/complaints/${complaint.id}`}>
          <div className="flex items-center gap-1 text-primary hover:underline cursor-pointer font-medium">
            Details <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </CardFooter>
    </Card>
  );
}
