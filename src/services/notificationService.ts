import { apiClient } from './apiClient';

export type AccountOption = {
  accountId: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  roleName: string;
};

export type SendNotificationPayload = {
  title: string;
  body: string;
  note?: string;
  targetType: 'ALL' | 'STUDENTS' | 'TEACHERS' | 'CUSTOM';
  targetIds?: string[];
};

export async function sendNotification(payload: SendNotificationPayload): Promise<string> {
  const response = await apiClient.post('/notifications/send', payload);
  return response.data;
}

export async function getSelectableAccounts(roleFilter?: 'STUDENT' | 'TEACHER'): Promise<AccountOption[]> {
  const response = await apiClient.get('/notifications/accounts', {
    params: roleFilter ? { roleFilter } : {}
  });
  return response.data;
}
