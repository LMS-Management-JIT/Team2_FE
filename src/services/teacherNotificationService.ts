import { apiClient } from './apiClient';

export type TeacherNotificationType = 'SYSTEM' | 'CLASS' | 'ATTENDANCE';

export type TeacherNotificationItem = {
  id: string;
  title: string;
  body: string;
  note?: string;
  type: TeacherNotificationType;
  collection: string;
  class_id?: string;
  session_id?: string;
  is_read: boolean;
  created_at: string;
};

// 📥 Lấy danh sách thông báo dành cho Teacher/Admin
export async function getTeacherNotifications(
  type?: TeacherNotificationType,
  signal?: AbortSignal
): Promise<TeacherNotificationItem[]> {
  const response = await apiClient.get<TeacherNotificationItem[]>('/notifications/teacher/my', {
    params: type ? { type } : {},
    signal,
  });
  return response.data;
}

// 👁️ Đánh dấu 1 thông báo là đã đọc
export async function markTeacherNotificationAsRead(
  type: TeacherNotificationType,
  notificationDocId: string
): Promise<void> {
  await apiClient.patch(`/notifications/teacher/${type.toLowerCase()}/${notificationDocId}/read`);
}

// 🟢 Đánh dấu tất cả thông báo là đã đọc
export async function markAllTeacherNotificationsAsRead(): Promise<void> {
  await apiClient.patch('/notifications/teacher/read-all');
}