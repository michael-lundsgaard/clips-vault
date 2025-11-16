"use client";

import { FileUpload } from "@/components/molecules/FileUpload";
import { useVideos } from "@/hooks/use-videos";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/atoms/Button";
import { RefreshCw } from "lucide-react";
import VideoCard from "@/components/molecules/VideoCard";

export default function Dashboard() {
	const { isAuthenticated, isLoading: authLoading } = useAuthStore();
	const { data: videos, isLoading, error, refetch } = useVideos();

	if (authLoading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		);
	}

	if (!isAuthenticated) {
		return (
			<div className="max-w-2xl mx-auto px-4 py-16 text-center">
				<h1 className="text-2xl font-bold text-gray-900 mb-4">
					Please sign in to view your dashboard
				</h1>
				<p className="text-gray-600">
					You need to be authenticated to access your video collection.
				</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="max-w-2xl mx-auto px-4 py-16 text-center">
				<h1 className="text-2xl font-bold text-red-600 mb-4">Error loading videos</h1>
				<p className="text-gray-600 mb-4">There was a problem loading your videos.</p>
				<Button onClick={() => refetch()}>Try Again</Button>
			</div>
		);
	}

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div className="flex justify-between items-center mb-8">
				<h1 className="text-3xl font-bold text-gray-900">Your Videos</h1>
				<Button variant="ghost" onClick={() => refetch()} loading={isLoading}>
					<RefreshCw className="h-4 w-4 mr-2" />
					Refresh
				</Button>
			</div>

			<div className="grid lg:grid-cols-4 gap-8">
				<div className="lg:col-span-1">
					<FileUpload />
				</div>

				<div className="lg:col-span-3">
					{isLoading ? (
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
							{[...Array(6)].map((_, i) => (
								<div key={i} className="animate-pulse">
									<div className="bg-gray-200 aspect-video rounded-lg mb-3"></div>
									<div className="space-y-2">
										<div className="h-4 bg-gray-200 rounded w-3/4"></div>
										<div className="h-3 bg-gray-200 rounded w-1/2"></div>
									</div>
								</div>
							))}
						</div>
					) : videos?.length === 0 ? (
						<div className="text-center py-16">
							<div className="text-gray-400 mb-4">
								<svg
									className="mx-auto h-16 w-16"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={1}
										d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
									/>
								</svg>
							</div>
							<h3 className="text-lg font-medium text-gray-900 mb-2">No videos yet</h3>
							<p className="text-gray-600">Upload your first video to get started.</p>
						</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
							{videos?.map((video) => (
								<VideoCard key={video.id} video={video} />
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
