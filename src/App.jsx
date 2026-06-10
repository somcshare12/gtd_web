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
      <CentralArea />
      <EventLog />      
    </div>
);
}




