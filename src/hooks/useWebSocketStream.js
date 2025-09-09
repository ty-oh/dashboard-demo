// src/hooks/useWebSocketStream.js
import { useEffect, useRef, useState } from 'react';

export default function useWebSocketStream(
  url,
  { onMessage, protocols, enabled = true } = {}
) {
  const wsRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const retryRef = useRef({ attempts: 0, timer: null, manualClose: false });
  const effectIdRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const myId = ++effectIdRef.current;

    const connect = () => {
      setStatus('connecting');
      if (
        wsRef.current &&
        (wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING)
      ) return;

      const ws = new WebSocket(url, protocols);
      wsRef.current = ws;

      ws.onopen = () => {
        if (myId !== effectIdRef.current) return;
        setStatus('open');
        retryRef.current.attempts = 0;
        retryRef.current.manualClose = false;
      };

      ws.onmessage = (evt) => {
        if (myId !== effectIdRef.current) return;
        try { onMessage?.(JSON.parse(evt.data)); } catch {}
      };

      ws.onerror = () => {
        if (myId !== effectIdRef.current) return;
        setStatus('error');
      };

      ws.onclose = () => {
        if (myId !== effectIdRef.current) return;
        setStatus('closed');
        if (!retryRef.current.manualClose) {
          const delay = Math.min(10000, 1000 * 2 ** retryRef.current.attempts);
          retryRef.current.attempts += 1;
          retryRef.current.timer = setTimeout(connect, delay);
        }
      };
    };

    connect();

    return () => {
      if (myId === effectIdRef.current) {
        retryRef.current.manualClose = true;
        clearTimeout(retryRef.current.timer);

        const ws = wsRef.current;
        if (ws) {
          // 핸들러 무력화
          ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
          // ✅ CONNECTING 단계에서는 강제 close하지 않음(경고 방지)
          if (ws.readyState === WebSocket.OPEN) {
            try { ws.close(); } catch {}
          }
        }
        wsRef.current = null;
      }
    };
  }, [url, protocols, enabled, onMessage]);

  const send = (payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof payload === 'string' ? payload : JSON.stringify(payload));
      return true;
    }
    return false;
  };

  return { status, send };
}
