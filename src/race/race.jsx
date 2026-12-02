import React from 'react';

const CELL = 50;
const SIZE = 6;

// Interior walls as [x1, y1, x2, y2]; the outer border is drawn separately.
const WALLS = [
  [50, 0, 50, 100],
  [100, 50, 100, 150],
  [0, 150, 100, 150],
  [150, 0, 150, 200],
  [150, 200, 250, 200],
  [200, 50, 300, 50],
  [200, 100, 200, 250],
  [100, 250, 250, 250],
  [50, 200, 50, 300],
  [250, 100, 300, 100],
];

// True if a wall sits on the edge between a cell and its neighbor.
function isBlocked(col, row, dx, dy) {
  const nc = col + dx;
  const nr = row + dy;
  if (nc < 0 || nr < 0 || nc >= SIZE || nr >= SIZE) return true;
  return WALLS.some(([x1, y1, x2, y2]) => {
    if (dx !== 0) {
      const x = Math.max(col, nc) * CELL;
      return x1 === x && x2 === x && Math.min(y1, y2) <= row * CELL && Math.max(y1, y2) >= (row + 1) * CELL;
    }
    const y = Math.max(row, nr) * CELL;
    return y1 === y && y2 === y && Math.min(x1, x2) <= col * CELL && Math.max(x1, x2) >= (col + 1) * CELL;
  });
}

function formatTime(total) {
  const m = Math.floor(total / 60);
  const sec = String(total % 60).padStart(2, '0');
  return `${m}:${sec}`;
}

export function Race() {
  const [seconds, setSeconds] = React.useState(0);
  const [pos, setPos] = React.useState({ col: 0, row: 0 });

  const [opponents, setOpponents] = React.useState({});
  const [connected, setConnected] = React.useState(false);
  const socketRef = React.useRef(null);
  const pctRef = React.useRef(0);
  const [joke, setJoke] = React.useState('');
  const finished = pos.col === SIZE - 1 && pos.row === SIZE - 1;

  // Tick once a second until the exit is reached; the cleanup also stops it when leaving the page.
  React.useEffect(() => {
    if (finished) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [finished]);

  // Live feed: other racers' progress arrives over the WebSocket the service opens at /ws.
  React.useEffect(() => {
    const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
    socketRef.current = socket;
    const send = (pct) => socket.readyState === WebSocket.OPEN && socket.send(JSON.stringify({ type: 'progress', pct }));

    socket.onopen = () => {
      setConnected(true);
      send(pctRef.current);
    };
    socket.onclose = () => {
      if (socketRef.current !== socket) return;
      setConnected(false);
      setOpponents({});
    };
    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'leave') {
        setOpponents((list) => {
          const { [msg.id]: _gone, ...rest } = list;
          return rest;
        });
      } else if (msg.type === 'progress') {
        setOpponents((list) => {
          // A racer we haven't seen just joined, so tell them where we are.
          if (!list[msg.id]) send(pctRef.current);
          return { ...list, [msg.id]: { name: msg.name, pct: msg.pct } };
        });
      }
    };
    return () => socket.close();
  }, []);

  const yourPct = Math.round(((pos.col + pos.row) / (2 * (SIZE - 1))) * 100);
  const rankings = [...Object.entries(opponents).map(([id, o]) => ({ id, ...o })), { id: 'you', name: 'you', pct: yourPct }].sort(
    (a, b) => b.pct - a.pct
  );

  // Tell the other racers whenever we move.
  React.useEffect(() => {
    pctRef.current = yourPct;
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'progress', pct: yourPct }));
  }, [yourPct]);

  // Real third-party call: fetch the reward joke once the race is finished.
  React.useEffect(() => {
    if (!finished) return;
    fetch('https://icanhazdadjoke.com/', { headers: { Accept: 'application/json' } })
      .then((response) => response.json())
      .then((data) => setJoke(data.joke))
      .catch(() => setJoke("Why don't scientists trust atoms? Because they make up everything!"));
  }, [finished]);

  // Save the finished run through the scores service; it only accepts signed-in racers.
  React.useEffect(() => {
    if (!finished) return;
    fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: localStorage.getItem('userName') || 'Guest',
        time: formatTime(seconds),
        date: new Date().toISOString().slice(0, 10),
      }),
    }).catch(() => {});
  }, [finished]);

  // Arrow keys move the marker one cell unless a wall is in the way.
  React.useEffect(() => {
    const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    function onKeyDown(e) {
      const move = moves[e.key];
      if (!move) return;
      e.preventDefault();
      setPos((p) => {
        if (p.col === SIZE - 1 && p.row === SIZE - 1) return p;
        return isBlocked(p.col, p.row, move[0], move[1]) ? p : { col: p.col + move[0], row: p.row + move[1] };
      });
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main>
      <section className='card-section'>
        <h2>Today's Maze</h2>
        <p>Time: <strong>{formatTime(seconds)}</strong></p>

        <svg width='300' height='300' viewBox='0 0 300 300' xmlns='http://www.w3.org/2000/svg' className='maze-svg'>
          <rect x='0' y='0' width='300' height='300' fill='none' stroke='black' strokeWidth='4' />

          {WALLS.map(([x1, y1, x2, y2]) => (
            <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke='black' strokeWidth='4' />
          ))}

          <circle cx={pos.col * CELL + 25} cy={pos.row * CELL + 25} r='8' fill='dodgerblue' />
          <text x={pos.col * CELL + 15} y={pos.row * CELL + 10} fontSize='10'>you</text>

          <rect x='262' y='262' width='26' height='26' fill='mediumseagreen' />
          <text x='255' y='255' fontSize='10'>exit</text>
        </svg>
      </section>

      <section className='card-section'>
        <h2>Live Rankings</h2>
        <p>{connected ? (rankings.length > 1 ? 'Racing live against other players.' : 'Connected. Waiting for other racers to join...') : 'Connecting to the race server...'}</p>
        <ol className='rankings-list'>
          {rankings.map((r) => (
            <li key={r.id}>{r.name} &mdash; {r.pct}% through the maze</li>
          ))}
        </ol>
      </section>

      {finished && (
        <section className='card-section'>
          <h2>Race Complete</h2>
          <p>Your time: <strong>{formatTime(seconds)}</strong></p>
          <p>
            Your reward, fetched live from the{' '}
            <a href='https://icanhazdadjoke.com/api' target='_blank' rel='noopener noreferrer'>icanhazdadjoke.com</a> API:
          </p>
          <blockquote>{joke ? `"${joke}"` : 'Fetching your reward...'}</blockquote>
        </section>
      )}
    </main>
  );
}
