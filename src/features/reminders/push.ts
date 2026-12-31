/** نقطة ربط Web Push لاحقًا: أرسل الاشتراك الناتج إلى خادمك (مفتاح VAPID العام) */
export async function subscribeToPush(vapidPublicKey: string): Promise<PushSubscription | null> {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg?.pushManager) return null;
    return (await reg.pushManager.getSubscription())
        ?? reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey });
}
