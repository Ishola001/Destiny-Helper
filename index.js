const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const webpush = require('web-push');

admin.initializeApp();
const db = admin.firestore();
const VAPID_PUBLIC = defineSecret('DH_VAPID_PUBLIC_KEY');
const VAPID_PRIVATE = defineSecret('DH_VAPID_PRIVATE_KEY');
const VAPID_SUBJECT = defineSecret('DH_VAPID_SUBJECT');

exports.deliverDestinyHelperPush = onDocumentCreated({
  document: 'notifs/{notificationId}',
  secrets: [VAPID_PUBLIC, VAPID_PRIVATE, VAPID_SUBJECT]
}, async (event) => {
  const notification = event.data?.data();
  if (!notification?.to) return;

  webpush.setVapidDetails(VAPID_SUBJECT.value(), VAPID_PUBLIC.value(), VAPID_PRIVATE.value());
  const subscriptions = await db.collection('pushSubscriptions')
    .where('studentName', '==', notification.to).get();

  const payload = JSON.stringify({
    title: notification.title || 'Destiny Helper',
    body: notification.text || 'You have a new notification.',
    data: notification.target || {},
    tag: notification.id || event.params.notificationId
  });

  await Promise.all(subscriptions.docs.map(async (snapshot) => {
    const subscription = snapshot.data().subscription;
    if (!subscription?.endpoint) return;
    try {
      await webpush.sendNotification(subscription, payload);
    } catch (error) {
      // Remove expired or revoked device subscriptions.
      if (error.statusCode === 404 || error.statusCode === 410) {
        await snapshot.ref.delete();
      } else {
        console.error('Web Push delivery failed', snapshot.id, error);
      }
    }
  }));
});
