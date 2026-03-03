import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertComplaint, type Complaint } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useComplaints() {
  return useQuery({
    queryKey: [api.complaints.list.path],
    queryFn: async () => {
      const res = await fetch(api.complaints.list.path);
      if (!res.ok) throw new Error("Failed to fetch complaints");
      const data = await res.json();
      return api.complaints.list.responses[200].parse(data);
    },
  });
}

export function useComplaint(id: number) {
  return useQuery({
    queryKey: [api.complaints.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.complaints.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch complaint");
      const data = await res.json();
      return api.complaints.get.responses[200].parse(data);
    },
    enabled: !!id,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertComplaint) => {
      const res = await fetch(api.complaints.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to submit complaint");
      }
      return api.complaints.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({
        title: "Complaint Submitted",
        description: "Your voice has been heard. AI is analyzing your report.",
      });
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateComplaintStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const storedUser = typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("auth_user") || "null")
    : null;

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const url = buildUrl(api.complaints.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(storedUser?.role && { "X-User-Role": storedUser.role }),
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      return api.complaints.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.complaints.get.path, id] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({
        title: "Status Updated",
        description: "The complaint status has been changed successfully.",
      });
    },
  });
}

export function useDeleteComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.complaints.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete complaint");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({
        title: "Deleted",
        description: "Complaint has been removed.",
      });
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      return api.stats.get.responses[200].parse(data);
    },
  });
}

export function useEvaluation() {
  return useQuery({
    queryKey: [api.evaluation.get.path],
    queryFn: async () => {
      const res = await fetch(api.evaluation.get.path);
      if (!res.ok) throw new Error("Failed to fetch evaluation metrics");
      const data = await res.json();
      return api.evaluation.get.responses[200].parse(data);
    },
  });
}

export function useAssignComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const storedUser =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("auth_user") || "null")
      : null;

  return useMutation({
    mutationFn: async ({
      id,
      assignedToUsername,
    }: {
      id: number;
      assignedToUsername: string;
    }) => {
      const url = buildUrl(api.complaints.assign.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(storedUser?.role && { "X-User-Role": storedUser.role }),
        },
        body: JSON.stringify({ assignedToUsername }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to assign complaint");
      }

      return api.complaints.assign.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      toast({
        title: "Complaint Assigned",
        description: "The complaint has been assigned to the selected authority.",
      });
    },
    onError: (error) => {
      toast({
        title: "Assignment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

