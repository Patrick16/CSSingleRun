import * as assert from 'assert';
import * as path from 'path';
import * as os from 'os';
import { ProjectService, ProjectConfig } from '../../services/projectService';
import { FrameworkVersion } from '../../services/dotnetService';

suite('ProjectService', () => {
	let service: ProjectService;
	const mockFramework: FrameworkVersion = {
		name: '.NET 6.0',
		version: '6.0.0',
		path: '/usr/local/share/dotnet/shared/Microsoft.NETCore.App/6.0.0'
	};

	setup(() => {
		service = new ProjectService();
	});

	test('should create project config on initialization', async () => {
		const csFile = path.join(os.tmpdir(), 'test.cs');
		
		// Create a temporary test file
		const fs = require('fs');
		fs.writeFileSync(csFile, 'class Program { static void Main() { } }');

		try {
			const config = await service.initializeSession(csFile, mockFramework);
			
			assert.ok(config);
			assert.ok(config.sessionId);
			assert.strictEqual(config.csFileName, 'test.cs');
			assert.strictEqual(config.selectedFramework.version, '6.0.0');
			assert.deepStrictEqual(config.packages, []);
		} finally {
			fs.unlinkSync(csFile);
		}
	});

	test('should add and remove packages', async () => {
		const csFile = path.join(os.tmpdir(), 'test2.cs');
		const fs = require('fs');
		fs.writeFileSync(csFile, 'class Program { static void Main() { } }');

		try {
			const config = await service.initializeSession(csFile, mockFramework);
			
			// Add package
			await service.addPackage({ id: 'Newtonsoft.Json', version: '13.0.1' });
			const packages = service.getPackages();
			assert.strictEqual(packages.length, 1);
			assert.strictEqual(packages[0].id, 'Newtonsoft.Json');

			// Remove package
			await service.removePackage('Newtonsoft.Json');
			assert.deepStrictEqual(service.getPackages(), []);
		} finally {
			fs.unlinkSync(csFile);
		}
	});

	test('should throw error if no session initialized', async () => {
		try {
			await service.removePackage('SomePackage');
			assert.fail('Should have thrown error');
		} catch (error: any) {
			assert.ok(error.message.includes('No active session'));
		}
	});

	test('should cleanup temp session for closed file', async () => {
		const csFile = path.join(os.tmpdir(), `test-close-${Date.now()}.cs`);
		const fs = require('fs');
		fs.writeFileSync(csFile, 'class Program { static void Main() { } }');

		try {
			const config = await service.initializeSession(csFile, mockFramework);
			assert.ok(fs.existsSync(config.projectPath));

			await service.cleanupSessionForFile(csFile);
			assert.strictEqual(fs.existsSync(config.projectPath), false);
		} finally {
			if (fs.existsSync(csFile)) {
				fs.unlinkSync(csFile);
			}
		}
	});
});
