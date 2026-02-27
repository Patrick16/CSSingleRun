import axios from 'axios';

export interface NugetPackageInfo {
	id: string;
	version: string;
	title?: string;
	description?: string;
	versions?: string[];
}

export interface NugetSearchResult {
	id: string;
	version: string;
	title?: string;
	description?: string;
	downloadCount?: number;
}

export class NugetService {
	private baseUrl = 'https://api.nuget.org/v3';
	private queryUrl = 'https://azuresearch-usnc.nuget.org/query';
	private serviceIndex: any = null;

	/**
	 * Search for NuGet packages by query (case-insensitive)
	 */
	async searchPackages(query: string, skip: number = 0, take: number = 20): Promise<NugetSearchResult[]> {
		try {
			const normalizedQuery = query.toLowerCase();
			const params = {
				q: normalizedQuery,
				skip,
				take,
				semVerLevel: '2.0.0'
			};

			const response = await axios.get(this.queryUrl, { params });
			const results = response.data.data || [];

			return results.map((item: any) => ({
				id: item.id,
				version: item.version,
				title: item.title || item.id,
				description: item.description,
				downloadCount: item.downloadCount
			}));
		} catch (error) {
			throw new Error(`Failed to search NuGet packages: ${error}`);
		}
	}

	/**
	 * Get all available versions for a package
	 */
	async getPackageVersions(packageId: string): Promise<string[]> {
		const normalizedId = packageId.toLowerCase();
		const versions = new Set<string>();

		const sortVersionsDesc = (input: string[]): string[] => {
			return input.sort((a, b) => {
				const aParts = a.split('.').map(Number);
				const bParts = b.split('.').map(Number);
				for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
					const aVal = aParts[i] || 0;
					const bVal = bParts[i] || 0;
					if (aVal !== bVal) {
						return bVal - aVal;
					}
				}
				return 0;
			});
		};

		try {
			const packageRegistration = `https://api.nuget.org/v3/registration5-semver2/${normalizedId}/index.json`;
			const response = await axios.get(packageRegistration);

			for (const item of response.data.items || []) {
				if (item.items) {
					for (const catalogItem of item.items) {
						versions.add(catalogItem.catalogEntry.version);
					}
				}
			}
			if (versions.size > 0) {
				return sortVersionsDesc(Array.from(versions));
			}
		} catch {
			// Fallback to flat container below
		}

		try {
			const flatContainer = `https://api.nuget.org/v3-flatcontainer/${normalizedId}/index.json`;
			const response = await axios.get(flatContainer);
			for (const version of response.data.versions || []) {
				versions.add(version);
			}

			if (versions.size > 0) {
				return sortVersionsDesc(Array.from(versions));
			}
		} catch {
			// Fallback to query endpoint below
		}

		try {
			const response = await axios.get(this.queryUrl, {
				params: { q: `packageid:${packageId}`, take: 1, prerelease: true, semVerLevel: '2.0.0' }
			});

			const pkg = (response.data?.data || []).find((item: any) =>
				(item.id || '').toLowerCase() === normalizedId
			);

			for (const versionInfo of pkg?.versions || []) {
				if (versionInfo.version) {
					versions.add(versionInfo.version);
				}
			}

			if (versions.size > 0) {
				return sortVersionsDesc(Array.from(versions));
			}
		} catch {
			// handled by final error below
		}

		throw new Error(`Failed to get versions for package ${packageId}: package not found on NuGet feeds`);
	}

	/**
	 * Get package metadata
	 */
	async getPackageMetadata(packageId: string, version?: string): Promise<NugetPackageInfo> {
		try {
			const packageCatalog = `https://api.nuget.org/v3/catalog0/data/${packageId.toLowerCase()}/${version || 'latest'}.json`;
			const response = await axios.get(packageCatalog);

			return {
				id: response.data.id,
				version: response.data.version,
				title: response.data.title,
				description: response.data.description,
				versions: response.data.versionHistory
			};
		} catch (error) {
			throw new Error(`Failed to get metadata for package ${packageId}: ${error}`);
		}
	}

	/**
	 * Validate package can be restored
	 */
	async validatePackage(packageId: string, version: string): Promise<boolean> {
		try {
			const searchResults = await this.searchPackages(packageId, 0, 1);
			return searchResults.some(r => r.id.toLowerCase() === packageId.toLowerCase());
		} catch {
			return false;
		}
	}
}
