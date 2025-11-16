export interface AppUser {
	id: string;
	role: "admin" | "user"; // TODO: expand roles
	usedStorageBytes: number;
	storageLimitBytes: number;
	createdAt: number;
}
