import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const _rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "";
// convert escaped \n to real newlines and strip surrounding quotes if present
const privateKey = _rawKey.replace(/\\n/g, "\n").replace(/^"|"$/g, "").trim();

if (!privateKey) {
	throw new Error("Missing FIREBASE_ADMIN_PRIVATE_KEY (after normalization).");
}

export const adminApp = getApps().length
	? getApps()[0]
	: initializeApp({
			credential: cert({
				privateKey,
				clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
				projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
			}),
			storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
		});

export const adminAuth = getAuth(adminApp); // Firebase Admin SDK Auth instance
export const adminDb = getFirestore(adminApp); // Firebase Admin SDK Firestore instance
export const adminStorage = getStorage(adminApp); // Firebase Admin SDK Storage instance
