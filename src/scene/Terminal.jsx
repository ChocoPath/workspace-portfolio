// A small fake terminal for the Mac desktop (opened from the dock).
// On open it types `kubectl get pods`, one pod per project; then it takes a few commands.
// With reduced motion the first command and its output appear at once.
import { useEffect, useRef, useState } from 'react';
import { owner, projects, playground, desktopIcons, terminal } from '../data/sections.js';

const PROMPT = `${terminal.user}@${terminal.host} ~ %`;
const FIRST = `kubectl get pods -n ${terminal.namespace}`;
const TYPE_MS = 45;

// Stable, pod-like suffixes derived from the id (e.g. "7d9f8c-x2k4p").
function suffix(id) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 11; i++) {
    s += i === 6 ? '-' : a[(h >>> (i * 3)) % a.length];
    h = Math.imul(h, 31) + 7 >>> 0;
  }
  return s;
}

const table = (rows) => {
  const widths = rows[0].map((_, c) => Math.max(...rows.map((r) => r[c].length)) + 3);
  return rows.map((r) => r.map((cell, c) => (c === r.length - 1 ? cell : cell.padEnd(widths[c]))).join(''));
};

function pods() {
  const items = [...projects, ...playground];
  return table([
    ['NAME', 'READY', 'STATUS', 'RESTARTS', 'AGE'],
    ...items.map((p, i) => [`${p.id}-${suffix(p.id)}`, '1/1', 'Running', '0', `${(i + 2) * 9}d`]),
  ]).map((text, i) => ({ text, kind: i === 0 ? 'muted' : 'pod' }));
}

function nodes() {
  return table([
    ['NAME', 'STATUS', 'ROLES', 'AGE'],
    ['pi-node-1', 'Ready', 'control-plane', '120d'],
    ['pi-node-2', 'Ready', 'worker', '120d'],
    ['pi-node-3', 'Ready', 'worker', '118d'],
  ]).map((text, i) => ({ text, kind: i === 0 ? 'muted' : 'pod' }));
}

// Things `open` understands: desktop icons and projects, by id or name.
function findTarget(arg) {
  const q = arg.toLowerCase();
  const all = [
    ...desktopIcons.map((i) => ({ id: i.id, names: [i.id, i.label.toLowerCase()] })),
    ...projects.map((p) => ({ id: p.id, names: [p.id, p.title.toLowerCase()] })),
  ];
  return all.find((t) => t.names.some((n) => n === q)) ?? all.find((t) => t.names.some((n) => n.startsWith(q)));
}

function run(input, onOpen) {
  const [cmd, ...args] = input.trim().split(/\s+/);
  const rest = args.join(' ');
  if (!cmd) return [];
  if (cmd === 'kubectl' || cmd === 'k') {
    if (args[0] === 'get' && /^(pods?|po)$/.test(args[1] ?? '')) return pods();
    if (args[0] === 'get' && /^(nodes?|no)$/.test(args[1] ?? '')) return nodes();
    return [{ text: 'Try: kubectl get pods · kubectl get nodes', kind: 'muted' }];
  }
  switch (cmd) {
    case 'help':
      return [
        'kubectl get pods    the projects, running',
        'kubectl get nodes   the Pi cluster on the desk',
        'ls                  what\'s on the desktop',
        'open <name>         open a folder or project',
        'whoami              who built this',
        'clear               clear the screen',
      ].map((text) => ({ text }));
    case 'ls':
      return [{ text: desktopIcons.map((i) => i.label).join('   ') }];
    case 'whoami':
      return [{ text: `${owner.name} · ${owner.role}` }];
    case 'open': {
      const t = rest && findTarget(rest);
      if (!t) return [{ text: rest ? `open: ${rest}: no such file or folder` : 'usage: open <name>', kind: 'muted' }];
      onOpen(t.id);
      return [];
    }
    case 'sudo':
      return [{ text: 'Nice try. This desk is read-only.', kind: 'muted' }];
    default:
      return [{ text: `zsh: command not found: ${cmd}  (try help)`, kind: 'muted' }];
  }
}

export default function Terminal({ reduced, focusOnOpen, onOpen }) {
  const [lines, setLines] = useState([]);
  const [typed, setTyped] = useState(reduced ? FIRST : '');
  const [ready, setReady] = useState(false); // intro finished; the visitor can type
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const end = useRef(null);

  // Intro: type the first command, then show its output.
  useEffect(() => {
    const finish = () => {
      setLines([{ text: `${PROMPT} ${FIRST}`, kind: 'cmd' }, ...pods()]);
      setTyped('');
      setReady(true);
    };
    if (reduced) {
      finish();
      return;
    }
    let i = 0;
    const t = setInterval(() => {
      i++;
      setTyped(FIRST.slice(0, i));
      if (i >= FIRST.length) {
        clearInterval(t);
        setTimeout(finish, 350);
      }
    }, TYPE_MS);
    return () => clearInterval(t);
    // Only on first open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && focusOnOpen) inputRef.current?.focus({ preventScroll: true });
  }, [ready, focusOnOpen]);

  // Keep the newest line in view (scrolls the window body, not the page).
  useEffect(() => {
    const body = end.current?.closest('.mac-win-body');
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines, typed]);

  const submit = (e) => {
    e.preventDefault();
    const value = input;
    setInput('');
    if (value.trim() === 'clear') {
      setLines([]);
      return;
    }
    // Run outside the state updater: `open` updates the desktop's state.
    const output = run(value, onOpen);
    setLines((ls) => [...ls, { text: `${PROMPT} ${value}`, kind: 'cmd' }, ...output]);
  };

  return (
    // Clicking anywhere in the terminal puts the cursor on the prompt.
    <div className="term" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l, i) => (
          <pre key={i} className={`term-line${l.kind ? ` is-${l.kind}` : ''}`}>
            {l.kind === 'cmd' ? (
              <>
                <span className="term-prompt">{PROMPT}</span>
                {l.text.slice(PROMPT.length)}
              </>
            ) : l.kind === 'pod' ? (
              // Colour the STATUS column.
              l.text.replace('Running', '\u0000Running\u0000').replace(' Ready ', '\u0000 Ready \u0000')
                .split('\u0000')
                .map((part, j) => (j === 1 ? <span key={j} className="term-ok">{part}</span> : part))
            ) : (
              l.text
            )}
          </pre>
        ))}
      </div>
      {ready ? (
        <form className="term-input-row" onSubmit={submit}>
          <label className="term-prompt" htmlFor="term-input">
            {PROMPT}
          </label>
          <input
            id="term-input"
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Terminal command (type help)"
          />
        </form>
      ) : (
        <pre className="term-line is-cmd" aria-hidden="true">
          <span className="term-prompt">{PROMPT}</span> {typed}
          <span className="term-caret" />
        </pre>
      )}
      <span ref={end} />
    </div>
  );
}
