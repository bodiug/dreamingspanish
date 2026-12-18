import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

test('the start page keeps the last Browse filters per language, without search text', () => {
  const directory = mkdtempSync(join(tmpdir(), 'ds-tv-browse-'));
  const binary = (name) => process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', name) : name;
  const projectFile = (path) => fileURLToPath(new URL(path, import.meta.url));
  try {
    execFileSync(binary('javac'), ['-d', directory,
      projectFile('../app/src/main/java/com/bodiug/dreamingspanish/WebsiteLanguage.java'),
      projectFile('../app/src/main/java/com/bodiug/dreamingspanish/BrowsePage.java'),
      projectFile('./java/com/bodiug/dreamingspanish/BrowsePageTest.java'),
    ]);
    execFileSync(binary('java'), ['-cp', directory, 'com.bodiug.dreamingspanish.BrowsePageTest']);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
