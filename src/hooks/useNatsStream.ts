import { useEffect, useState } from 'react';

export interface TmNatsParameter {
  code: string;
  description: string;
  engValue: string;
  unit: string;
}

export interface HkNatsReport {
  sid: number;
  service: number;
  subservice: number;
  module: string;
  timestamp: string;
  parameters: TmNatsParameter[];
}


export function useNatsStream(subject: string, maxItems = 50) {
  const [messages, setMessages] = useState<HkNatsReport[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const url = `/api/stream?subject=${encodeURIComponent(subject)}`;
    const es = new EventSource(url);
    es.onopen = () => setConnected(true);
    es.onmessage = (e) => {
      try {
        const report = JSON.parse(e.data) as HkNatsReport;
        setMessages(prev => [...prev.slice(-(maxItems - 1)), report]);
      } catch {
        console.error('SSE parse error:', e.data);
      }
    };
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, [subject, maxItems]);

  return { messages, connected };
}


