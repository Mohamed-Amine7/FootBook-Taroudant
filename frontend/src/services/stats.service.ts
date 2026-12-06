import { api } from "@/lib/api";
import type {
  AdminStats,
  User,
  UserStatus,
  CreatedUserResponse,
} from "@/lib/types";

export async function getAdminStats(): Promise<AdminStats> {
  return api<AdminStats>("/stats/admin");
}

export async function getAdminUsers(role?: string): Promise<User[]> {
  const query = role ? `?role=${encodeURIComponent(role)}` : "";
  return api<User[]>(`/admin/users${query}`);
}

export async function updateUserStatus(id: string, status: UserStatus): Promise<User> {
  return api<User>(`/admin/users/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export async function resetUserPassword(id: string): Promise<CreatedUserResponse> {
  return api<CreatedUserResponse>(`/admin/users/${id}/reset-password`, {
    method: "POST",
  });
}
