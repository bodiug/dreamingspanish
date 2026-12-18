import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

test('website HTML is patched for the TV and preloads the entry module', () => {
  const directory = mkdtempSync(join(tmpdir(), 'ds-tv-html-'));
  const binary = (name) => process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', name) : name;
  const projectFile = (path) => fileURLToPath(new URL(path, import.meta.url));
  try {
    execFileSync(binary('javac'), ['-d', directory,
      projectFile('../app/src/main/java/com/bodiug/dreamingspanish/WebsiteHtmlPatch.java'),
      projectFile('./java/com/bodiug/dreamingspanish/WebsiteHtmlPatchTest.java'),
    ]);
    execFileSync(binary('java'), ['-cp', directory, 'com.bodiug.dreamingspanish.WebsiteHtmlPatchTest']);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
