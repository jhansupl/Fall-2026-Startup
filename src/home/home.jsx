import React from 'react';
import { Link } from 'react-router-dom';
import { defaultScores } from '../scores/scores';

export function Home() {
  const [userName, setUserName] = React.useState('Guest');
  const [topScores, setTopScores] = React.useState([]);

  // Ask the service who is signed in; the auth cookie is the source of truth, not the browser's storage.
  React.useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { username: 'Guest' }))
      .then((me) => setUserName(me.username))
      .catch(() => setUserName('Guest'));
    fetch('/api/scores')
      .then((res) => res.json())
      .then((saved) => setTopScores(saved.slice(0, 3)))
      .catch(() => setTopScores(defaultScores.slice(0, 3)));
  }, []);

  return (
    <main>
      <section className='card-section'>
        <h2>Race your friends through a brand new maze, every time</h2>
        <p>
          Maze Racer drops you and your friends into the exact same procedurally generated maze at the exact same
          instant. First one to the exit wins, and you can watch everyone else's marker scrambling through the walls
          in real time. No two mazes repeat, so there's always a new one to beat.
        </p>
      </section>

      <section className='card-section'>
        <h2>Status</h2>
        <p>Logged in as: <strong id='loggedInUser'>{userName}</strong></p>
        <p><Link to='/login'>Login or create an account</Link></p>
      </section>

      <section className='card-section'>
        <h2>Today's Maze</h2>
        <p>A new maze is generated every day. Here's a preview of what today's layout looks like.</p>

        <img
          src='/images/maze-preview.png'
          alt="Preview of today's generated maze, showing the start and exit points"
          width='220'
          height='220'
          loading='lazy'
          className='maze-preview'
        />

        <p><Link to='/race'>Start racing &rarr;</Link></p>
      </section>

      <section className='card-section'>
        <h2>Top Racers</h2>
        <p>A quick look at the fastest solve times. See the full <Link to='/scores'>leaderboard</Link> for more.</p>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Username</th>
              <th>Best Time</th>
            </tr>
          </thead>
          <tbody>
            {topScores.map(([name, time], i) => (
              <tr key={i}><td>{i + 1}</td><td>{name}</td><td>{time}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
