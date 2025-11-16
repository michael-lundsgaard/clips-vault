import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminStorage, adminDb } from "@/lib/firebase/server";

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
		const { title, size, storagePath } = body;

		if (!title || !size || !storagePath) {
			return NextResponse.json(
				{ error: "Title, size, and storage path are required" },
				{ status: 400 }
			);
		}

		const decodedToken = await verifySession(request);
		const userId = decodedToken.uid;

		// Verify the file exists in storage
		const bucket = adminStorage.bucket();
		const file = bucket.file(storagePath);

		try {
			const [exists] = await file.exists();
			if (!exists) {
				return NextResponse.json({ error: "File not found in storage" }, { status: 404 });
			}
		} catch (storageError) {
			console.error("Error checking file existence:", storageError);
			return NextResponse.json({ error: "Failed to verify file upload" }, { status: 500 });
		}

		// Generate download URL
		// const [downloadUrl] = await file.getSignedUrl({
		// 	version: "v4",
		// 	action: "read",
		// 	expires: Date.now() + 15 * 60 * 1000, // 15 minutes
		// });

		// Save video metadata to Firestore
		const videoData = {
			title,
			// url: downloadUrl,
			storagePath,
			sizeBytes: size,
			createdAt: Date.now(),
			userId,
			uploadedBy: decodedToken.email || "Unknown",
		};

		const docRef = await adminDb.collection("videos").add(videoData);

		// Return the created video with its ID
		const createdVideo = {
			id: docRef.id,
			...videoData,
		};

		return NextResponse.json(createdVideo, { status: 201 });
	} catch (error) {
		console.error("Error completing upload:", error);

		if (error instanceof Error && error.message === "Authentication failed") {
			return NextResponse.json({ error: "Authentication required" }, { status: 401 });
		}

		return NextResponse.json({ error: "Failed to complete video upload" }, { status: 500 });
	}
}
