"use client";

import { memo } from "react";

interface ThumbnailProps {
	previewUrl?: string | null;
	title: string;
	onClick?: () => void;
	className?: string;
}

function Thumbnail({ previewUrl, title, onClick, className = "" }: ThumbnailProps) {
	return (
		<div
			role="button"
			tabIndex={0}
			onClick={onClick}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") onClick?.();
			}}
			className={`aspect-video bg-gray-100 rounded-md mb-3 flex items-center justify-center relative overflow-hidden cursor-pointer ${className}`}
			aria-label={`Open player for ${title}`}
		>
			{previewUrl ? (
				// muted preview without autoplay on the grid
				<video
					src={previewUrl}
					className="object-cover w-full h-full"
					muted
					playsInline
					preload="metadata"
					aria-hidden
				/>
			) : (
				<div className="flex items-center justify-center w-full h-full text-gray-400">
					<svg
						className="h-12 w-12"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
					>
						<path d="M5 3v18l15-9L5 3z" />
					</svg>
				</div>
			)}

			{/* Play overlay */}
			<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
				<div className="bg-black bg-opacity-30 rounded-full p-3 pointer-events-none">
					<svg
						className="h-6 w-6 text-white"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
					>
						<path d="M5 3v18l15-9L5 3z" />
					</svg>
				</div>
			</div>
		</div>
	);
}

export default memo(Thumbnail);
