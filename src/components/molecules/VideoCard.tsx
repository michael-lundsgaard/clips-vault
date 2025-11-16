"use client";

import { memo, useState } from "react";
import { Video } from "@/types/video";
import { Button } from "@/components/atoms/Button";
import { formatBytes, formatDate } from "@/lib/utils";
import { useDeleteVideo, useVideoUrl } from "@/hooks/use-videos";
import { Trash2 } from "lucide-react";
import Thumbnail from "@/components/atoms/Thumbnail";
import { VideoModal } from "@/components/molecules/VideoModal";

interface VideoCardProps {
	video: Video;
}

function VideoCard({ video }: VideoCardProps) {
	const deleteVideo = useDeleteVideo();
	const [open, setOpen] = useState(false);

	// Get fresh URL for this video
	const { data: urlData } = useVideoUrl(video.storagePath);
	const videoUrl = urlData?.url || video.url;

	const handleDelete = () => {
		if (confirm("Are you sure you want to delete this video?")) {
			deleteVideo.mutate({ id: video.id, storagePath: video.storagePath });
		}
	};

	return (
		<>
			<div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
				<Thumbnail previewUrl={videoUrl} title={video.title} onClick={() => setOpen(true)} />

				<div className="space-y-2">
					<h3 className="font-semibold text-gray-900 truncate">{video.title}</h3>

					<div className="text-sm text-gray-500 space-y-1">
						<p>Size: {formatBytes(video.sizeBytes)}</p>
						<p>Created: {formatDate(video.createdAt)}</p>
					</div>

					<div className="flex gap-2 pt-2">
						<Button size="sm" className="flex-1" onClick={() => setOpen(true)}>
							Watch
						</Button>
						<Button
							variant="danger"
							size="sm"
							onClick={handleDelete}
							loading={(deleteVideo as any).isPending}
						>
							<Trash2 className="h-4 w-4" />
						</Button>
					</div>
				</div>
			</div>

			<VideoModal
				open={open}
				onClose={() => setOpen(false)}
				src={videoUrl}
				title={video.title}
				sizeLabel={formatBytes(video.sizeBytes)}
				createdLabel={formatDate(video.createdAt)}
			/>
		</>
	);
}

export default memo(VideoCard);
