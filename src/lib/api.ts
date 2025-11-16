export class ApiError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
		this.name = "ApiError";
	}
}

export async function apiCall<T>(
	endpoint: string,
	options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
	const { requireAuth, ...fetchOptions } = options;

	let headers = {
		"Content-Type": "application/json",
		...fetchOptions.headers,
	};

	if (requireAuth) {
		const { auth } = await import("@/lib/firebase/client");
		const idToken = await auth.currentUser?.getIdToken();

		if (!idToken) {
			throw new ApiError(401, "Authentication required");
		}

		if (fetchOptions.body && typeof fetchOptions.body === "string") {
			const body = JSON.parse(fetchOptions.body);
			body.idToken = idToken;
			fetchOptions.body = JSON.stringify(body);
		} else if (!fetchOptions.body) {
			fetchOptions.body = JSON.stringify({ idToken });
		}
	}

	const response = await fetch(endpoint, {
		...fetchOptions,
		headers,
	});

	if (!response.ok) {
		const error = await response.text();
		throw new ApiError(response.status, error || "Request failed");
	}

	return response.json() as Promise<T>;
}
