import * as assert from 'assert';
import { DotnetService } from '../../services/dotnetService';

suite('Terminal Run Integration', () => {
	test('buildRunCommand should preserve quoted project path', () => {
		const service = new DotnetService();
		const command = service.buildRunCommand('C:\\tmp path\\My Project.csproj');
		assert.strictEqual(command, 'dotnet run --project "C:\\tmp path\\My Project.csproj"');
	});
});
