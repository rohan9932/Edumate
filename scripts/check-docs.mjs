import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

const BASELINE_TEMPLATE_DEPS = new Set([
  '@types/react',
  'expo',
  'expo-constants',
  'expo-device',
  'expo-font',
  'expo-image',
  'expo-linking',
  'expo-router',
  'expo-splash-screen',
  'expo-status-bar',
  'expo-system-ui',
  'react',
  'react-dom',
  'react-native',
  'react-native-gesture-handler',
  'react-native-reanimated',
  'react-native-safe-area-context',
  'react-native-screens',
  'react-native-web',
  'react-native-worklets',
  'typescript',
]);

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function checkAgentsLength() {
  const agents = readText('AGENTS.md');
  if (agents.length >= 12000) {
    errors.push(`AGENTS.md is ${agents.length} chars (must be < 12,000).`);
  }
}

function extractSection(markdown, headingPrefix) {
  const start = markdown.indexOf(headingPrefix);
  if (start === -1) return '';
  const rest = markdown.slice(start + headingPrefix.length);
  const nextHeading = rest.search(/\n##\s+/);
  return nextHeading === -1 ? rest : rest.slice(0, nextHeading);
}

function checkPlanAndChunks() {
  const plan = readText('docs/IMPLEMENTATION_PLAN.md');
  const chunkTables = extractSection(plan, '## Chunk Tables');
  const activityLog = extractSection(plan, '## Activity Log');
  const rowPattern = /^\|\s*\[([ x~!])\]\s*\|\s*`([A-Z]+-\d+)`\s*\|[^|]+\|[^|]+\|[^|]+\|\s*\[[^\]]+\]\(([^)]+)\)\s*\|/gm;

  let match;
  let count = 0;
  while ((match = rowPattern.exec(chunkTables)) !== null) {
    count += 1;
    const [, status, id, rawLink] = match;
    const relChunkMatch = /docs\/plan\/[^\s)]+/.exec(rawLink);
    if (!relChunkMatch) {
      errors.push(`${id}: Could not parse chunk link "${rawLink}".`);
      continue;
    }

    const chunkRelPath = relChunkMatch[0];
    if (!fs.existsSync(path.join(ROOT, chunkRelPath))) {
      errors.push(`${id}: Missing chunk file ${chunkRelPath}.`);
      continue;
    }

    const chunkText = readText(chunkRelPath);
    const tasksSection = extractSection(chunkText, '## Tasks');
    const checksSection = extractSection(chunkText, '## Acceptance Checks');
    const untickedTasks = tasksSection.match(/^- \[ \]/gm) ?? [];
    const untickedChecks = (checksSection.match(/^- \[ \].*$/gm) ?? []).filter(
      (line) => !line.includes('**Manual')
    );
    const manualUnticked = (checksSection.match(/^- \[ \].*$/gm) ?? []).filter((line) =>
      line.includes('**Manual')
    );

    if (status === 'x') {
      if (untickedTasks.length > 0) {
        errors.push(`${id}: Marked [x] in tracker but has ${untickedTasks.length} unticked task(s).`);
      }
      if (untickedChecks.length > 0) {
        errors.push(`${id}: Marked [x] in tracker but has ${untickedChecks.length} unticked automated check(s).`);
      }
      if (manualUnticked.length > 0) {
        warnings.push(`${id}: ${manualUnticked.length} manual device check(s) still awaiting test phone run.`);
      }
      if (!activityLog.includes(`\`${id}\``)) {
        errors.push(`${id}: Marked [x] in tracker but missing from Activity Log.`);
      }
      if (id !== 'DOC-00') {
        const slugFile = path.basename(chunkRelPath);
        const learnPath = path.join(ROOT, 'docs/learn', slugFile);
        if (!fs.existsSync(learnPath)) {
          errors.push(`${id}: Missing learning note docs/learn/${slugFile}.`);
        }
      }
    } else if (status === ' ') {
      const tickedTasks = tasksSection.match(/^- \[x\]/gm) ?? [];
      if (tickedTasks.length > 0) {
        errors.push(`${id}: Status is [ ] in tracker but chunk file already has ticked tasks.`);
      }
    }
  }

  if (count === 0) {
    errors.push('No chunk rows parsed from docs/IMPLEMENTATION_PLAN.md.');
  }
}

function checkSchemaSync() {
  const schemaDir = path.join(ROOT, 'src/db/schema');
  if (!fs.existsSync(schemaDir)) return;

  const dbSchemaDoc = readText('docs/DB_SCHEMA.md');
  const files = fs.readdirSync(schemaDir).filter((f) => f.endsWith('.ts'));
  for (const file of files) {
    const src = fs.readFileSync(path.join(schemaDir, file), 'utf8');
    const tableMatches = src.matchAll(/sqliteTable\(\s*['"]([^'"]+)['"]/g);
    for (const m of tableMatches) {
      if (!dbSchemaDoc.includes(m[1])) {
        errors.push(`Table "${m[1]}" in src/db/schema/${file} is not documented in docs/DB_SCHEMA.md.`);
      }
    }
  }
}

function checkDependencySync() {
  const pkg = JSON.parse(readText('package.json'));
  const arch = readText('docs/ARCHITECTURE.md');
  const approvedSection = extractSection(arch, '### Approved Additional Dependencies Log');
  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };

  for (const depName of Object.keys(allDeps)) {
    if (BASELINE_TEMPLATE_DEPS.has(depName)) continue;
    if (!approvedSection.includes(`\`${depName}\``)) {
      errors.push(`Package "${depName}" in package.json is missing from docs/ARCHITECTURE.md Approved Additional Dependencies Log.`);
    }
  }
}

checkAgentsLength();
checkPlanAndChunks();
checkSchemaSync();
checkDependencySync();

for (const w of warnings) {
  console.warn(`WARN: ${w}`);
}
if (errors.length > 0) {
  for (const e of errors) {
    console.error(`ERROR: ${e}`);
  }
  process.exit(1);
}

console.log('check:docs passed with 0 errors.');
