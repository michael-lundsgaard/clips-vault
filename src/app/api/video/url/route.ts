import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/server";
import { getStorage } from "firebase-admin/storage";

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
		await verifySession(request);
		const { storagePath } = await request.json();

		if (!storagePath) {
			return NextResponse.json({ error: "Storage path required" }, { status: 400 });
		}

		const bucket = getStorage().bucket();
		const file = bucket.file(storagePath);

		// Generate a signed URL valid for 2 hours
		const expiresMs = Date.now() + 2 * 60 * 60 * 1000;
		const [url] = await file.getSignedUrl({
			action: "read",
			expires: expiresMs,
		});

		return NextResponse.json({ url, expiresAt: expiresMs });
	} catch (error) {
		console.error("Error generating video URL:", error);
		return NextResponse.json({ error: "Failed to generate URL" }, { status: 500 });
	}
}
