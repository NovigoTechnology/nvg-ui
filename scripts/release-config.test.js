import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { analyzeCommits } from '@semantic-release/commit-analyzer';
import { describe, expect, it } from 'vitest';

const releaseConfig = JSON.parse(readFileSync(resolve(process.cwd(), '.releaserc.json'), 'utf8'));
const analyzerEntry = releaseConfig.plugins.find(
  plugin => Array.isArray(plugin) && plugin[0] === '@semantic-release/commit-analyzer'
);
const analyzerConfig = analyzerEntry?.[1] ?? {};
const logger = { log() {} };

async function analyze(message) {
  return analyzeCommits(analyzerConfig, {
    commits: [{ hash: 'test-commit', message }],
    logger,
  });
}

describe('semantic-release commit analysis', () => {
  it('ignores breaking-change wording embedded in dependency chores', async () => {
    const message = [
      'chore(deps)(deps-dev): bump the development-dependencies group',
      '',
      'Upstream release note: BREAKING CHANGE in the header parser.',
    ].join('\n');

    await expect(analyze(message)).resolves.toBeNull();
  });

  it('still publishes a major version for an explicit breaking feature', async () => {
    const message = [
      'feat(api): replace the public API',
      '',
      'BREAKING CHANGE: consumers must migrate to the new API.',
    ].join('\n');

    await expect(analyze(message)).resolves.toBe('major');
  });
});
