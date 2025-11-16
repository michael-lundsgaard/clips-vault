import { useUploadVideo } from "@/hooks/use-videos";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Upload } from "lucide-react";
import { useState } from "react";

export function FileUpload() {
	const [file, setFile] = useState<File | null>(null);
	const uploadVideo = useUploadVideo();

	const handleUpload = () => {
		if (!file) return;

		uploadVideo.mutate(file, {
			onSuccess: () => {
				setFile(null);
				// Reset file input
				const input = document.getElementById("file-upload") as HTMLInputElement;
				if (input) input.value = "";
			},
		});
	};

	return (
		<div className="bg-white rounded-lg border border-gray-200 p-6">
			<h3 className="text-lg font-semibold mb-4">Upload Video</h3>

			<div className="space-y-4">
				<Input
					id="file-upload"
					type="file"
					accept="video/*"
					onChange={(e) => setFile(e.target.files?.[0] || null)}
					label="Select video file"
				/>

				{file && (
					<div className="text-sm text-gray-600">
						Selected: {file.name} ({Math.round(file.size / 1024 / 1024)} MB)
					</div>
				)}

				<Button
					onClick={handleUpload}
					disabled={!file}
					loading={uploadVideo.isPending}
					className="w-full"
				>
					<Upload className="h-4 w-4 mr-2" />
					Upload Video
				</Button>
			</div>
		</div>
	);
}
