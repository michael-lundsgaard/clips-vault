import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminStorage } from "@/lib/firebase/server";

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
		const { fileName, fileType, fileSize } = body;

		if (!fileName || !fileType || !fileSize) {
			return NextResponse.json(
				{ error: "File name, type, and size are required" },
				{ status: 400 }
			);
		}

		// Validate file type
		if (!fileType.startsWith("video/")) {
			return NextResponse.json({ error: "Only video files are allowed" }, { status: 400 });
		}

		// Validate file size (e.g., 500MB limit)
		const maxSize = 500 * 1024 * 1024; // 500MB
		if (fileSize > maxSize) {
			return NextResponse.json(
				{ error: "File size too large. Maximum size is 500MB" },
				{ status: 400 }
			);
		}

		const decodedToken = await verifySession(request);
		const userId = decodedToken.uid;

		// Generate unique file path
		const timestamp = Date.now();
		const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
		const storagePath = `videos/${userId}/${timestamp}_${sanitizedFileName}`;

		// Generate signed URL for upload
		const bucket = adminStorage.bucket();
		const file = bucket.file(storagePath);

		const [uploadUrl] = await file.getSignedUrl({
			version: "v4",
			action: "write",
			expires: Date.now() + 15 * 60 * 1000, // 15 minutes
			contentType: fileType,
		});

		return NextResponse.json({
			uploadUrl,
			storagePath,
			fileId: `${timestamp}_${sanitizedFileName}`,
		});
	} catch (error) {
		console.error("Error generating upload URL:", error);

		if (error instanceof Error && error.message === "Authentication failed") {
			return NextResponse.json({ error: "Authentication required" }, { status: 401 });
		}

		return NextResponse.json({ error: "Failed to generate upload URL" }, { status: 500 });
	}
}
