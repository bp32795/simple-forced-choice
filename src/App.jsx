import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Poll from './pages/Poll';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <a href="/" className="logo">⚔️ Forced Choice</a>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/poll/:shareCode" element={<Poll />} />
        </Routes>
      </main>
    </div>
  );
}
