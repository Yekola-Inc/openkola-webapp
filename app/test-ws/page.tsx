'use client';

import { useState, useEffect, useRef } from 'react';

export default function TestWSPage() {
  const [status, setStatus] = useState('Déconnecté');
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState('Bonjour, apprends-moi le lingala');
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const wsUrl = 'ws://localhost:8080';
    console.log('[TEST] Connecting to:', wsUrl);
    setStatus('Connexion en cours...');

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[TEST] ✅ Connected!');
      setStatus('✅ Connecté');
      setMessages(prev => [...prev, '✅ WebSocket connecté à ' + wsUrl]);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('[TEST] Message received:', data);

      if (data.type === 'hello') {
        setMessages(prev => [...prev, '👋 Serveur dit bonjour']);
      } else if (data.type === 'status') {
        setMessages(prev => [...prev, `⏳ Status: ${data.value}`]);
      } else if (data.type === 'assistant_message') {
        setMessages(prev => [...prev, `🤖 IA: ${data.data?.say || 'Réponse reçue'}`]);
      }
    };

    ws.onerror = (error) => {
      console.error('[TEST] ❌ Error:', error);
      setStatus('❌ Erreur de connexion');
      setMessages(prev => [...prev, '❌ Erreur WebSocket']);
    };

    ws.onclose = (event) => {
      console.log('[TEST] Closed:', event.code, event.reason);
      setStatus('🔌 Déconnecté');
      setMessages(prev => [...prev, `🔌 Connexion fermée (code: ${event.code})`]);
    };

    return () => {
      ws.close();
    };
  }, []);

  const sendMessage = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const msg = {
        type: 'user_message',
        sessionId: 'test-browser-' + Date.now(),
        message: input
      };
      console.log('[TEST] Sending:', msg);
      wsRef.current.send(JSON.stringify(msg));
      setMessages(prev => [...prev, `📤 Vous: ${input}`]);
      setInput('');
    } else {
      setMessages(prev => [...prev, '❌ WebSocket non connecté']);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Test WebSocket OpenKola AI</h1>

      <div className="mb-4 p-4 bg-gray-100 rounded">
        <strong>Status:</strong> {status}
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          className="w-full p-2 border rounded"
          placeholder="Votre message..."
        />
        <button
          onClick={sendMessage}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Envoyer
        </button>
      </div>

      <div className="border rounded p-4 h-96 overflow-y-auto bg-white">
        <h2 className="font-bold mb-2">Messages:</h2>
        {messages.map((msg, i) => (
          <div key={i} className="mb-2 p-2 bg-gray-50 rounded text-sm">
            {msg}
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-gray-400">Aucun message</p>
        )}
      </div>
    </div>
  );
}
