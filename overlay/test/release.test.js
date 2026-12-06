const test = require('node:test');
const assert = require('node:assert');
const { run } = require('../tools/release');

test('run returns empty text when the output goes to the terminal', () => {
  assert.strictEqual(run('git', ['--version'], { stdio: 'inherit' }), '');
});

test('run returns the trimmed output when it is captured', () => {
  assert.match(run('git', ['--version']), /^git version \S+$/);
});
