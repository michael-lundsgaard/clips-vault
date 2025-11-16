import { adminAuth, adminDb } from "@/lib/firebase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
	const { idToken, title, storagePath, size } = await req.json();

	const decoded = await adminAuth.verifyIdToken(idToken);
	const uid = decoded.uid;

	const doc = await adminDb.collection("videos").add({
		uid,
		title,
		storagePath,
		size,
		createdAt: Date.now(),
	});

	return NextResponse.json({ id: doc.id });
}
