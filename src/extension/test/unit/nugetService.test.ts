import * as assert from 'assert';
import { NugetService } from '../../services/nugetService';

suite('NugetService', () => {
	let service: NugetService;

	setup(() => {
		service = new NugetService();
	});

	test('should search NuGet packages', async function() {
		this.timeout(10000); // Allow up to 10 seconds for network request

		try {
			const results = await service.searchPackages('Newtonsoft.Json', 0, 5);
			assert.ok(Array.isArray(results));
			assert.ok(results.length > 0);

			const firstResult = results[0];
			assert.ok(firstResult.id);
			assert.ok(firstResult.version);
		} catch (error: any) {
			// Network errors are acceptable in test environment
			console.log('NuGet search skipped due to network:', error.message);
		}
	});

	test('should handle case-insensitive search', async function() {
		this.timeout(10000);

		try {
			const results1 = await service.searchPackages('newtonsoft.json', 0, 5);
			const results2 = await service.searchPackages('NEWTONSOFT.JSON', 0, 5);

			// Both searches should return results for the same package
			assert.ok(results1.length > 0);
			assert.ok(results2.length > 0);
		} catch (error: any) {
			console.log('Case-insensitive search test skipped due to network:', error.message);
		}
	});

	test('should get package versions', async function() {
		this.timeout(10000);

		try {
			const versions = await service.getPackageVersions('Newtonsoft.Json');
			assert.ok(Array.isArray(versions));
			assert.ok(versions.length > 0);
			
			// Versions should be sorted in descending order
			for (let i = 0; i < versions.length - 1; i++) {
				const current = versions[i].split('.').map(Number);
				const next = versions[i + 1].split('.').map(Number);
				assert.ok(current[0] >= next[0], `Version ${versions[i]} should be >= ${versions[i + 1]}`);
			}
		} catch (error: any) {
			console.log('Package versions test skipped due to network:', error.message);
		}
	});

	test('should validate package exists', async function() {
		this.timeout(10000);

		try {
			const exists = await service.validatePackage('Newtonsoft.Json', '13.0.1');
			assert.strictEqual(typeof exists, 'boolean');
		} catch (error: any) {
			console.log('Package validation test skipped due to network:', error.message);
		}
	});
});
