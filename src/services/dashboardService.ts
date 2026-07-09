import { apiClient } from './apiClient';
import type { HistoryAction, HistoryEntityType, HistoryChangeDetail } from './types';

export type DashboardResponse = {
  totalModules: number;
  totalClasses: number;
  totalStudents: number;
  totalTeachers: number;
  recentHistories: HistoryResponse[];
};

export type HistoryResponse = {
  id: string;
  action: HistoryAction;
  actorId: string;
  actorName: string;
  changes: Record<string, HistoryChangeDetail>;
  createdAt: string;
  entityId: string;
  entityName: string;
  entityType: HistoryEntityType;
};

export async function getDashboardData(): Promise<DashboardResponse> {
  const { data } = await apiClient.get<DashboardResponse>('/dashboard');
  return data;
}