// Dán 6 dòng cấu hình Firebase của phòng tập vào đây để bật đồng bộ Cloud thời gian thực
// Xem hướng dẫn chi tiết trong file HUONG_DAN_FIREBASE.md
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
