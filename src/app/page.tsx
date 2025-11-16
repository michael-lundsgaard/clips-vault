import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Video, Upload, Shield, ClipboardList } from "lucide-react";

export default function Home() {
	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
			<div className="text-center">
				<Video className="mx-auto h-16 w-16 text-blue-600 mb-8" />
				<h1 className="text-4xl font-bold text-gray-900 sm:text-6xl mb-6">
					Welcome to Clips Vault
				</h1>
				<p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
					Your secure, personal video storage solution. Upload, organize, and share your video clips
					with friends and family.
				</p>

				<div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
					<Link href="/dashboard">
						<Button size="lg" className="w-full sm:w-auto">
							Get Started
						</Button>
					</Link>
					<Link href="/upload">
						<Button variant="secondary" size="lg" className="w-full sm:w-auto">
							Upload Video
						</Button>
					</Link>
				</div>

				{/* Features */}
				<div className="grid md:grid-cols-3 gap-8 mt-16">
					<div className="text-center">
						<Upload className="h-12 w-12 text-blue-600 mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-gray-900 mb-2">Easy Upload</h3>
						<p className="text-gray-600">
							Drag and drop your videos for instant upload to secure cloud storage.
						</p>
					</div>

					<div className="text-center">
						<Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Storage</h3>
						<p className="text-gray-600">
							Your videos are encrypted and stored securely with Firebase.
						</p>
					</div>

					<div className="text-center">
						<Video className="h-12 w-12 text-blue-600 mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-gray-900 mb-2">Easy Sharing</h3>
						<p className="text-gray-600">
							Share your clips with friends through secure, private links.
						</p>
					</div>
				</div>

				{/* Todo / Roadmap */}
				<div className="mt-12 max-w-3xl mx-auto text-left bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-6 sm:p-8 rounded-lg shadow">
					<div className="flex items-center gap-3 mb-4">
						<ClipboardList className="h-6 w-6 text-blue-600" />
						<h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
							Todo / Roadmap
						</h2>
					</div>

					<ol className="list-decimal pl-6 space-y-4 text-gray-800 dark:text-gray-200">
						<li className="leading-relaxed">
							Improve the data-fetching on reload — implement proper caching (client & edge/server)
							to reduce Firebase Storage reads and avoid exceeding quotas.
							<ul className="list-disc pl-5 mt-2 text-sm text-gray-600 dark:text-gray-400 space-y-1">
								<li>
									Serve thumbnails/metadata in lists and defer full video fetch to the VideoModal on
									user intent.
								</li>
								<li>Consider CDN caching or signed URLs with controlled lifetimes.</li>
							</ul>
						</li>

						<li className="leading-relaxed">
							Clean up API routes — review handlers and consider alternative designs (edge
							functions, consolidated serverless proxy) to simplify and harden the API.
						</li>

						<li className="leading-relaxed">
							Implement authentication allow-listing so only selected users have read/write access —
							explore Firebase allowlist options, custom claims, or an admin-managed list.
						</li>

						<li className="leading-relaxed">
							Add a persistent theme switch (Dark / Light) — provide a visible toggle, respect
							system preference, and persist the user choice (localStorage or profile setting).
						</li>
					</ol>
				</div>
			</div>
		</div>
	);
}
