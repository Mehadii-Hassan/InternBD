import { readFileSync, readdirSync } from "fs";
import { join } from "path";

function search(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && entry.name !== 'node_modules') search(fullPath);
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
      const content = readFileSync(fullPath, 'utf8');
      if (content.includes('href="#"')) {
        console.log(fullPath);
      }
    }
  }
}
search('.');