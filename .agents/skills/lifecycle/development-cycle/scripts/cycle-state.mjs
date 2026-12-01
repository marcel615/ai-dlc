import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync, fsyncSync, linkSync, lstatSync, mkdirSync, openSync,
  readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { hostname } from 'node:os';
import { basename, join } from 'node:path';

const usage = `Usage: node cycle-state.mjs <project-worktree> status
       node cycle-state.mjs <project-worktree> start <session-id> < initial-state.json
       node cycle-state.mjs <project-worktree> resume <session-id> <run-id>
       node cycle-state.mjs <project-worktree> recover <session-id> <observed-lock-fingerprint>
       node cycle-state.mjs <project-worktree> save <owner-token> < state-patch.json
       node cycle-state.mjs <project-worktree> release <owner-token>`;

function fail(message) {
  throw new Error(message);
}

function git(cwd, args, allowedStatuses = [0]) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  if (result.error) throw result.error;
  if (!allowedStatuses.includes(result.status)) {
    fail(`git ${args[0]} failed: ${result.stderr.trim()}`);
  }
  return result;
}

function projectPaths(worktree) {
  const root = realpathSync.native(worktree);
  const top = git(root, ['rev-parse', '--show-toplevel']).stdout.replace(/\r?\n$/, '');
  if (realpathSync.native(top) !== root) fail('Use a project worktree root');

  const common = (path) => realpathSync.native(
    git(path, ['rev-parse', '--path-format=absolute', '--git-common-dir']).stdout.replace(/\r?\n$/, ''),
  );
  const [primaryEntry] = git(root, ['worktree', 'list', '--porcelain', '-z']).stdout.split('\0', 1);
  if (!primaryEntry.startsWith('worktree ')) fail('Primary worktree could not be resolved');

  const primary = realpathSync.native(primaryEntry.slice('worktree '.length));
  if (common(root) !== common(primary)) fail('Primary worktree belongs to a different repository');
  if (git(primary, ['rev-parse', '--is-bare-repository']).stdout.trim() === 'true') {
    fail('A primary working tree is required');
  }

  const directory = join(primary, '.hansam-cycle');
  const directoryInfo = statIfPresent(directory);
  if (directoryInfo && !directoryInfo.isDirectory()) fail(`Expected a directory: ${directory}`);

  return {
    primary,
    directory,
    state: join(directory, 'project-cycle.json'),
    lock: join(directory, 'project-cycle.lock'),
  };
}

function statIfPresent(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function requireIgnored(paths, name) {
  const path = `.hansam-cycle/${name}`;
  if (git(paths.primary, ['check-ignore', '-q', '--', path], [0, 1]).status !== 0) {
    fail(`Git must ignore ${path}; check the local info/exclude`);
  }
}

function prepareDirectory(paths) {
  if (git(paths.primary, ['ls-files', '-z', '--', '.hansam-cycle']).stdout) {
    fail('.hansam-cycle contains tracked files');
  }
  requireIgnored(paths, 'project-cycle.json');
  requireIgnored(paths, 'project-cycle.lock');
  try {
    mkdirSync(paths.directory);
  } catch (error) {
    if (error.code !== 'EEXIST' || !lstatSync(paths.directory).isDirectory()) throw error;
  }
}

function jsonObject(text, label) {
  let value;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    fail(`Invalid JSON in ${label}`);
  }
  if (!value || Array.isArray(value) || typeof value !== 'object') {
    fail(`Expected a JSON object in ${label}`);
  }
  return value;
}

function readRecord(path) {
  const info = statIfPresent(path);
  if (!info) return null;
  if (!info.isFile()) fail(`Expected a regular file: ${path}`);
  try {
    const raw = readFileSync(path);
    return {
      value: jsonObject(raw.toString('utf8'), path),
      fingerprint: createHash('sha256').update(raw).digest('hex'),
    };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateState(state) {
  if (state.version !== 1 || !isText(state.runId) || !isText(state.stage)
      || !Number.isSafeInteger(state.requested) || state.requested < 1
      || !Number.isSafeInteger(state.completed) || state.completed < 0
      || state.completed > state.requested) {
    fail('Invalid cycle state: expected version 1, runId, stage, requested and completed');
  }
  if (state.stage === 'complete' && state.pendingOperation != null) {
    fail('A complete cycle cannot have a pending operation');
  }
  return state;
}

function readState(paths) {
  const record = readRecord(paths.state);
  return record ? validateState(record.value) : null;
}

function readLock(paths) {
  const record = readRecord(paths.lock);
  if (record && !isText(record.value.runId)) fail('Lock has no identifiable runId');
  return record;
}

function temporaryPath(paths, id = randomUUID()) {
  return join(paths.directory, `project-cycle-${id}.tmp`);
}

function publishJson(paths, value, tempPath, publish) {
  requireIgnored(paths, basename(tempPath));
  const fd = openSync(tempPath, 'wx');
  let removeTemp = true;
  try {
    try {
      writeFileSync(fd, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    // rename consumes the staged file. Another process may then create the same name.
    removeTemp = !publish(tempPath);
  } finally {
    if (removeTemp) unlinkSync(tempPath);
  }
}

function newLock(runId, sessionId) {
  return { runId, sessionId, host: hostname(), acquiredAt: new Date().toISOString(), token: randomUUID() };
}

function acquire(paths, runId, sessionId) {
  const lock = newLock(runId, sessionId);
  try {
    publishJson(paths, lock, temporaryPath(paths), (staged) => {
      // A hard link publishes a complete lock without replacing an existing owner.
      linkSync(staged, paths.lock);
      return false;
    });
  } catch (error) {
    if (error.code === 'EEXIST') fail('Cycle lock already exists; inspect status');
    throw error;
  }
  return lock;
}

function assertOwner(paths, token) {
  const record = readLock(paths);
  if (!record || record.value.token !== token) fail('Cycle lock is missing or belongs to another owner');
  return record.value;
}

function release(paths, token) {
  assertOwner(paths, token);
  unlinkSync(paths.lock);
  return { released: true };
}

function replaceState(paths, state, token) {
  publishJson(paths, state, temporaryPath(paths), (staged) => {
    assertOwner(paths, token);
    renameSync(staged, paths.state);
    return true;
  });
}

function start(paths, sessionId, state) {
  validateState(state);
  if (state.stage === 'complete' || state.completed !== 0) fail('Start requires a new, unfinished cycle');

  const lock = acquire(paths, state.runId, sessionId);
  try {
    const previous = readState(paths);
    if (previous && previous.stage !== 'complete') fail('An unfinished cycle exists; resume it');
    if (previous?.runId === state.runId) fail('Start requires a new runId');
    replaceState(paths, state, lock.token);
    return { lock, state };
  } catch (error) {
    release(paths, lock.token);
    throw error;
  }
}

function resume(paths, sessionId, runId) {
  const lock = acquire(paths, runId, sessionId);
  try {
    const state = readState(paths);
    if (!state || state.runId !== runId || state.stage === 'complete') {
      fail('No unfinished state matches this runId');
    }
    return { lock, state };
  } catch (error) {
    release(paths, lock.token);
    throw error;
  }
}

function recover(paths, sessionId, fingerprint) {
  if (!/^[a-f0-9]{64}$/.test(fingerprint)) fail('Use the lock fingerprint reported by status');
  const previous = readLock(paths);
  if (previous?.fingerprint !== fingerprint) fail('Observed lock changed; inspect status again');

  const lock = newLock(previous.value.runId, sessionId);
  // A deterministic staging file serializes recoveries of this exact lock.
  const tempPath = temporaryPath(paths, `recover-${fingerprint}`);
  try {
    publishJson(paths, lock, tempPath, (staged) => {
      if (readLock(paths)?.fingerprint !== fingerprint) fail('Observed lock changed; inspect status again');
      renameSync(staged, paths.lock);
      return true;
    });
  } catch (error) {
    if (error.code === 'EEXIST') fail(`Recovery staging file already exists: ${tempPath}`);
    throw error;
  }
  return { lock };
}

function save(paths, token, patch) {
  const lock = assertOwner(paths, token);
  const current = readState(paths);
  if (!current || current.runId !== lock.runId || current.stage === 'complete') {
    fail('No unfinished state matches the lock');
  }
  const state = validateState({ ...current, ...patch });
  if (state.runId !== current.runId || state.version !== current.version
      || state.requested !== current.requested || state.completed < current.completed) {
    fail('Run identity and requested count must stay fixed; completed count cannot decrease');
  }
  replaceState(paths, state, token);
  return { state };
}

function status(paths) {
  const record = readLock(paths);
  let lock = null;
  if (record) {
    const { token, ...owner } = record.value;
    lock = { ...owner, fingerprint: record.fingerprint };
  }
  return { primaryWorktree: paths.primary, directory: paths.directory, lock, state: readState(paths) };
}

function main([worktree, command, ...args]) {
  const arities = { status: 0, start: 1, resume: 2, recover: 2, save: 1, release: 1 };
  if (!worktree || !Object.hasOwn(arities, command) || args.length !== arities[command] || !args.every(isText)) {
    fail(usage);
  }
  const paths = projectPaths(worktree);
  if (command === 'status') return status(paths);
  prepareDirectory(paths);

  switch (command) {
    case 'start': return start(paths, args[0], jsonObject(readFileSync(0, 'utf8'), 'stdin'));
    case 'resume': return resume(paths, ...args);
    case 'recover': return recover(paths, ...args);
    case 'save': return save(paths, args[0], jsonObject(readFileSync(0, 'utf8'), 'stdin'));
    case 'release': return release(paths, args[0]);
  }
}

try {
  console.log(JSON.stringify(main(process.argv.slice(2))));
} catch (error) {
  console.error(`cycle-state: ${error.message}`);
  process.exitCode = 1;
}
