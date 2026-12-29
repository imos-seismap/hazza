// إعدادات إشعارات تطبيق «هزة أرضية» للمواطنين (Firebase، نفس مشروع quake-report-26)
// appId لازم يكون مال تطبيق ويب جديد بـ Firebase، غير appId مال تطبيق الكادر
// إذا تبقى فارغة، بطاقة «تفعيل الإشعارات» ما تطلع وكل شي ثاني يشتغل عادي.
window.IMOS_PUSH = {
  apiKey: "AIzaSyC3J0vtCOXw-upoajsW-aipnVs8GGFMyEM",
  authDomain: "quake-report-26.firebaseapp.com",
  projectId: "quake-report-26",
  messagingSenderId: "842427480703",
  appId: "1:842427480703:web:c9ff3631fdd30fdee35d4a",   // ← الصق هنا appId الجديد مال تطبيق المواطنين (من Firebase)
  vapidKey: "BEzAse5Ik_VXx-Jn-ovlJ71a6cvO5evbc_uIDwfVm3VPXilITsa8WQn2IgIbmEBzmUmqGLs0p-8LOwEapTFWCWw"
};
