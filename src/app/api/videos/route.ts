import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/server";

async function verifySession(request: NextRequest) {
	try {
		// First try to get session from cookie
		const cookieStore = await cookies();
		const sessionCookie = cookieStore.get("session")?.value;

		if (sessionCookie) {
			const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
			return decodedClaims;
		}

		// Fallback to ID token from request body
		const { idToken } = await request.json();
		if (idToken) {
			const decodedToken = await adminAuth.verifyIdToken(idToken);
			return decodedToken;
		}

		throw new Error("No valid authentication found");
	} catch (error) {
		throw new Error("Authentication failed");
	}
}

export async function POST(request: NextRequest) {
	try {
		const decodedToken = await verifySession(request);
		const userId = decodedToken.uid;

		// Get user's videos from Firestore
		const videosRef = adminDb.collection("videos");
		const snapshot = await videosRef
			.where("userId", "==", userId)
			.orderBy("createdAt", "desc")
			.get();

		const videos = snapshot.docs.map((doc) => ({
			id: doc.id,
			...doc.data(),
		}));

		return NextResponse.json(videos);
	} catch (error) {
		console.error("Error fetching videos:", error);
		return NextResponse.json({ error: "Failed to fetch videos" }, { status: 500 });
	}
}

export async function GET(request: NextRequest) {
	// For direct GET requests (alternative to POST)
	try {
		const cookieStore = await cookies();
		const sessionCookie = cookieStore.get("session")?.value;

		if (!sessionCookie) {
			return NextResponse.json({ error: "Authentication required" }, { status: 401 });
		}

		const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
		const userId = decodedClaims.uid;

		const videosRef = adminDb.collection("videos");
		const snapshot = await videosRef
			.where("userId", "==", userId)
			.orderBy("createdAt", "desc")
			.get();

		const videos = snapshot.docs.map((doc) => ({
			id: doc.id,
			...doc.data(),
		}));

		return NextResponse.json(videos);
	} catch (error) {
		console.error("Error fetching videos:", error);
		return NextResponse.json({ error: "Failed to fetch videos" }, { status: 500 });
	}
}
