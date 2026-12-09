export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAPedHdcR7biAEj5ZL3gf5IfHoWZoQTtbk",
  authDomain: "ajarn-pan-thepmongkhon.firebaseapp.com",
  projectId: "ajarn-pan-thepmongkhon",
  storageBucket: "ajarn-pan-thepmongkhon.firebasestorage.app",
  messagingSenderId: "1019296057281",
  appId: "1:1019296057281:web:01528800fe97fee2199140",
  measurementId: "G-9S9ZXKRCF0"
};

export const SITE_DOC_PATH = {
  collection: "siteConfig",
  docId: "ajarn_pan_main"
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG &&
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId
  );
}