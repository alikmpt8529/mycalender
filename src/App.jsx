import React from 'react';
import Calendar from './components/Calendar';
import './styles.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>My Calendar</h1>
      </header>
      <main className="app-main">
        <Calendar />
      </main>
    </div>
  );
}

export default App;

