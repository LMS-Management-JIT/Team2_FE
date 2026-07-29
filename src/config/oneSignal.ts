import OneSignal from 'react-onesignal';
import { toast } from 'sonner';

let isInitStarted = false;
let currentLoggedInAccountId: string | null = null;
let authOperationPromise: Promise<void> = Promise.resolve();

export const setupOneSignal = async (accountId: string, externalIdHash?: string) => {
  if (!accountId) return;

  // 🟢 SỬA TẠI ĐÂY: đổi initialized thành isInitialized
  if (currentLoggedInAccountId === accountId && OneSignal.isInitialized) return;

  authOperationPromise = authOperationPromise.then(async () => {
    try {
      // 🟢 SỬA TẠI ĐÂY: đổi initialized thành isInitialized
      if (!isInitStarted && !OneSignal.isInitialized) {
        isInitStarted = true;

        await OneSignal.init({
          appId: "919a378c-ae46-4a1d-b781-f646ee5133fb",
          allowLocalhostAsSecureOrigin: true,
          serviceWorkerPath: "OneSignalSDKWorker.js",
          serviceWorkerParam: { scope: "/" },
        });

        OneSignal.Notifications.addEventListener('foregroundWillDisplay', (event) => {
          const { title, body } = event.notification;

          toast(title || "Thông báo hệ thống", {
            description: body,
            duration: 6000,
            position: 'top-right',
            icon: '🔔',
            style: {
              background: '#fff7ed',
              border: '1px solid #ffedd5',
              color: '#c2410c',
              borderRadius: '12px',
              fontWeight: '500',
            },
          });

          window.dispatchEvent(new CustomEvent('app:new-notification'));
        });

        OneSignal.Notifications.addEventListener('click', (event) => {
          window.dispatchEvent(new CustomEvent('onesignal:notification-clicked', { detail: event.notification }));
        });
      }

      if (externalIdHash) {
        await OneSignal.login(String(accountId), externalIdHash);
      } else {
        await loginWithRetry(String(accountId));
      }

      currentLoggedInAccountId = accountId;

      if (OneSignal.Notifications.permission !== true) {
        OneSignal.Slidedown.promptPush().catch(() => {});
      }
    } catch (error: any) {
      // Nếu lỗi là do đã init từ trước thì bỏ qua, không reset trạng thái
      if (error?.message?.includes('SDK already initialized')) {
        isInitStarted = true;
        return;
      }
      console.error("Lỗi cấu hình OneSignal:", error);
      isInitStarted = false;
      currentLoggedInAccountId = null;
    }
  });

  return authOperationPromise;
};

async function loginWithRetry(accountId: string, attempt = 1): Promise<void> {
  try {
    await OneSignal.login(accountId);
  } catch (error: any) {
    const status = error?.status || error?.response?.status;
    if (status === 409 && attempt < 3) {
      await new Promise(resolve => setTimeout(resolve, 800 * attempt));
      return loginWithRetry(accountId, attempt + 1);
    }
    throw error;
  }
}

export const logoutOneSignal = async () => {
  authOperationPromise = authOperationPromise.then(async () => {
    try {
      await OneSignal.logout();
      currentLoggedInAccountId = null;
    } catch (error) {
      console.error("Lỗi đăng xuất OneSignal:", error);
    }
  });
  return authOperationPromise;
};