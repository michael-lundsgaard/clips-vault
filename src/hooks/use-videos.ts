import { apiCall } from "@/lib/api";
import { Video } from "@/types/video";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

/* Signed URL settings — adjust if your server issues different TTLs */
const SIGNED_URL_TTL_MS = 2 * 60 * 60 * 1000; // signed URL validity (2 hours)
const REFRESH_BUFFER_MS = 5 * 60 * 1000; // refresh X minutes before expiry (5 minutes)
const STALE_TIME = Math.max(0, SIGNED_URL_TTL_MS - REFRESH_BUFFER_MS); // keep as fresh while valid

export function useVideos() {
	return useQuery({
		queryKey: ["videos"],
		queryFn: () =>
			apiCall<Video[]>("/api/videos", {
				method: "POST",
				requireAuth: true,
			}),
	});
}

export function useVideoUrl(storagePath: string, enabled: boolean = true) {
	return useQuery({
		queryKey: ["video-url", storagePath],
		queryFn: () =>
			apiCall<{ url: string }>("/api/video/url", {
				method: "POST",
				requireAuth: true,
				body: JSON.stringify({ storagePath }),
			}),
		enabled: enabled && !!storagePath,
		staleTime: STALE_TIME,
		// reduce background traffic for video URLs;
		refetchOnWindowFocus: false,
	});
}

export function useDeleteVideo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, storagePath }: { id: string; storagePath: string }) =>
			apiCall("/api/videos/delete", {
				method: "POST",
				requireAuth: true,
				body: JSON.stringify({ id, storagePath }),
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["videos"] });
		},
	});
}

export function useUploadVideo() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (file: File) => {
			// Get upload URL
			const { uploadUrl, storagePath } = await apiCall<{
				uploadUrl: string;
				storagePath: string;
			}>("/api/upload-request", {
				method: "POST",
				requireAuth: true,
				body: JSON.stringify({
					fileName: file.name,
					fileType: file.type,
					fileSize: file.size,
				}),
			});

			// Upload file
			await fetch(uploadUrl, {
				method: "PUT",
				headers: { "Content-Type": file.type },
				body: file,
			});

			// Complete upload
			return apiCall("/api/video/complete", {
				method: "POST",
				requireAuth: true,
				body: JSON.stringify({
					title: file.name,
					size: file.size,
					storagePath,
				}),
			});
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["videos"] });
		},
	});
}
