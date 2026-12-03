import { useState, useEffect, useRef, useCallback } from 'react';
import { RawSensorRow } from './sensorData';

export type LiveConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'live';

interface UseLiveTelemetryOptions {
  wsUrl?: string;
  enabled?: boolean;
  onPacket?: (packet: RawSensorRow) => void;
}

const getDefaultWsUrl = () => {
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    return `ws://${window.location.hostname}:5001/ws`;
  }
  return 'ws://localhost:5001/ws';
};

export function useLiveTelemetry({
  wsUrl = getDefaultWsUrl(),
  enabled = true,
  onPacket,
}: UseLiveTelemetryOptions = {}) {
  const [status, setStatus] = useState<LiveConnectionStatus>('disconnected');
  const [packetsCount, setPacketsCount] = useState<number>(0);
  const [streamHz, setStreamHz] = useState<number>(0);
  const [lastPacket, setLastPacket] = useState<RawSensorRow | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);
  const packetCountRef = useRef<number>(0);
  const lastPacketTimeRef = useRef<number>(0);
  const onPacketRef = useRef(onPacket);
  onPacketRef.current = onPacket;

  // Calculate packet frequency (Hz)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastPacket = now - lastPacketTimeRef.current;

      // If no packet received in last 2 seconds, drop from 'live' to 'connected'
      if (timeSinceLastPacket > 2000 && socketRef.current?.readyState === WebSocket.OPEN) {
        setStatus('connected');
        setStreamHz(0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const connect = useCallback(() => {
    if (!enabled) return;

    try {
      setStatus('connecting');
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      let hzCounter = 0;
      let lastHzTimestamp = Date.now();

      ws.onopen = () => {
        setStatus('connected');
        console.log('[Live Telemetry] Connected to bridge server:', wsUrl);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);

          if (payload.type === 'telemetry' && payload.data) {
            const raw = payload.data as RawSensorRow;
            packetCountRef.current++;
            lastPacketTimeRef.current = Date.now();
            setLastPacket(raw);
            setPacketsCount(packetCountRef.current);
            setStatus('live');

            // Calculate Hz
            hzCounter++;
            const now = Date.now();
            if (now - lastHzTimestamp >= 1000) {
              setStreamHz(hzCounter);
              hzCounter = 0;
              lastHzTimestamp = now;
            }

            if (onPacketRef.current) {
              onPacketRef.current(raw);
            }
          }
        } catch (err) {
          console.warn('[Live Telemetry] Message parse warning:', err);
        }
      };

      ws.onclose = () => {
        setStatus('disconnected');
        setStreamHz(0);
        socketRef.current = null;
        // Auto-reconnect after 3 seconds
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };

      ws.onerror = () => {
        setStatus('disconnected');
      };
    } catch (e) {
      setStatus('disconnected');
    }
  }, [wsUrl, enabled]);

  useEffect(() => {
    connect();

    return () => {
      clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [connect]);

  return {
    status,
    isConnected: status === 'connected' || status === 'live',
    isLive: status === 'live',
    packetsCount,
    streamHz,
    lastPacket,
    reconnect: connect,
  };
}
