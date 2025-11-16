"use client";
import React, { useEffect, useRef } from "react";

interface VideoModalProps {
	open: boolean;
	onClose: () => void;
	src?: string | null;
	title?: string;
	sizeLabel?: string;
	createdLabel?: string;
}

export function VideoModal({
	open,
	onClose,
	src,
	title,
	sizeLabel,
	createdLabel,
}: VideoModalProps) {
	const ref = useRef<HTMLVideoElement | null>(null);

	// close on escape
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		if (open) document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	// programmatic play when modal opens; pause/reset when closed
	useEffect(() => {
		const el = ref.current;
		if (open && el) {
			const p = el.play();
			if (p && typeof p.then === "function")
				p.catch(() => {
					/* autoplay blocked */
				});
		}
		if (!open && el) {
			el.pause();
			try {
				el.currentTime = 0;
			} catch {}
		}
	}, [open]);

	if (!open) return null;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4"
			role="dialog"
			aria-modal="true"
		>
			<div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden />
			<div className="relative w-full max-w-4xl mx-auto bg-transparent">
				<button
					className="absolute top-3 right-3 z-10 bg-white/90 rounded-full p-1 shadow"
					onClick={onClose}
					aria-label="Close player"
				>
					<svg
						className="h-5 w-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
					>
						<path d="M6 6l12 12M6 18L18 6" />
					</svg>
				</button>

				<div className="rounded-md overflow-hidden bg-black">
					<video
						ref={ref}
						src={src ?? undefined}
						className="w-full h-auto bg-black"
						controls
						playsInline
					>
						Your browser does not support the video tag.
					</video>
				</div>

				<div className="mt-3 bg-white rounded-b-md p-3 shadow">
					<div className="flex items-center justify-between">
						<div>
							<h4 className="font-semibold text-gray-900">{title}</h4>
							<p className="text-sm text-gray-500">
								{sizeLabel} {createdLabel ? `• ${createdLabel}` : ""}
							</p>
						</div>
						<div>
							{src && (
								<a
									href={src}
									target="_blank"
									rel="noreferrer"
									className="text-sm text-blue-600 hover:underline"
								>
									Open in new tab
								</a>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
