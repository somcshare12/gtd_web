import { useState } from 'react';
import Header from './components/Header';
import LeftPanel from './components/LeftPanel';
import CentralArea from './components/CentralArea';
import RightPanel from './components/RightPanel';
import EventLog from './components/EventLog';
import './App.css';
import { useNatsStream } from './hooks/useNatsStream';

export default function App() {
const { lastMessage, connected } = useNatsStream('/api/stream/test');

return (
    <div className="app">
      <Header />     
      <LeftPanel />
      <CentralArea />
      <RightPanel />
      <EventLog />      
    </div>
);
}


/*
function App() {
const { lastMessage, connected } = useNatsStream('/api/stream/test');


  return (
    <div className="app">
      <Header />     
      <LeftPanel />
      <CentralArea />
      <RightPanel />
      <EventLog />
      <div style={{ padding: 24, fontFamily: 'monospace' }}>
      <h1>NATS → Gateway → React</h1>
      <p>Status: {connected ? '🟢 connected' : '🔴 disconnected'}</p>
      <p>Last message: <code>{lastMessage ?? '(waiting...)'}</code></p>
    </div>
    </div>
  );
}
*/
