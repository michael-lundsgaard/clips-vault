"use client";

import { FileUpload } from "@/components/molecules/FileUpload";
import { useAuthStore } from "@/stores/auth-store";

export default function UploadPage() {
	const { isAuthenticated, isLoading } = useAuthStore();

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		);
	}

	if (!isAuthenticated) {
		return (
			<div className="max-w-2xl mx-auto px-4 py-16 text-center">
				<h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to upload videos</h1>
				<p className="text-gray-600">
					You need to be authenticated to upload videos to your vault.
				</p>
			</div>
		);
	}

	return (
		<div className="max-w-2xl mx-auto px-4 py-16">
			<div className="text-center mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">Upload Video</h1>
				<p className="text-gray-600">
					Select a video file from your device to upload to your personal vault.
				</p>
			</div>

			<FileUpload />
		</div>
	);
}
