import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb, adminStorage } from "@/lib/firebase/server";

async function verifySession(request: NextRequest) {
	try {
		const cookieStore = await cookies();
		const sessionCookie = cookieStore.get("session")?.value;

		if (sessionCookie) {
			const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
			return decodedClaims;
		}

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
		const body = await request.json();
		const { id, storagePath } = body;

		if (!id || !storagePath) {
			return NextResponse.json(
				{ error: "Video ID and storage path are required" },
				{ status: 400 }
			);
		}

		const decodedToken = await verifySession(request);
		const userId = decodedToken.uid;

		// Verify the video belongs to the user
		const videoRef = adminDb.collection("videos").doc(id);
		const videoDoc = await videoRef.get();

		if (!videoDoc.exists) {
			return NextResponse.json({ error: "Video not found" }, { status: 404 });
		}

		const videoData = videoDoc.data();
		if (videoData?.userId !== userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
		}

		// Delete from Storage
		try {
			const bucket = adminStorage.bucket();
			const file = bucket.file(storagePath);
			await file.delete();
		} catch (storageError) {
			console.error("Error deleting from storage:", storageError);
			// Continue with Firestore deletion even if storage deletion fails
		}

		// Delete from Firestore
		await videoRef.delete();

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error deleting video:", error);

		if (error instanceof Error && error.message === "Authentication failed") {
			return NextResponse.json({ error: "Authentication required" }, { status: 401 });
		}

		return NextResponse.json({ error: "Failed to delete video" }, { status: 500 });
	}
}

export async function DELETE(request: NextRequest) {
	// Alternative DELETE method
	return POST(request);
}
