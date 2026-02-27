import * as assert from 'assert';
import * as path from 'path';
import { DotnetService } from '../../services/dotnetService';

suite('DotnetService', () => {
	let service: DotnetService;

	setup(() => {
		service = new DotnetService();
	});

	test('should detect frameworks', async () => {
		const frameworks = await service.detectFrameworks();
		assert.ok(Array.isArray(frameworks));
		// At least one framework should be detected if dotnet is installed
		if (frameworks.length > 0) {
			assert.ok(frameworks[0].version);
			assert.ok(frameworks[0].name);
			assert.ok(frameworks[0].path);
		}
	});

	test('should return same frameworks on second call (cached)', async () => {
		const frameworks1 = await service.detectFrameworks();
		const frameworks2 = await service.detectFrameworks();
		assert.deepStrictEqual(frameworks1, frameworks2);
	});

	test('should validate dotnet is available', async () => {
		const isAvailable = await service.isDotnetAvailable();
		assert.strictEqual(typeof isAvailable, 'boolean');
	});

	test('should generate valid temp directory path', () => {
		const tempDir = service.getTempDirectoryForSession('test.cs');
		assert.ok(tempDir.includes('fastcodeext-sessions'));
		assert.ok(tempDir.includes('session-'));
	});
});
