import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

test('desktop user agent reports the installed WebView Chrome version', () => {
  const directory = mkdtempSync(join(tmpdir(), 'ds-tv-ua-'));
  const binary = (name) => process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', name) : name;
  const projectFile = (path) => fileURLToPath(new URL(path, import.meta.url));
  try {
    execFileSync(binary('javac'), ['-d', directory,
      projectFile('../app/src/main/java/com/bodiug/dreamingspanish/DesktopUserAgent.java'),
      projectFile('./java/com/bodiug/dreamingspanish/DesktopUserAgentTest.java'),
    ]);
    execFileSync(binary('java'), ['-cp', directory, 'com.bodiug.dreamingspanish.DesktopUserAgentTest']);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
