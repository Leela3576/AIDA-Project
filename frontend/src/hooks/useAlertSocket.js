// src/hooks/useAlertSocket.js
import { useEffect, useState } from "react";

export function useAlertSocket() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8000/ws/alerts");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const id = Date.now();
      setNotifications((prev) => [...prev, { ...data, id }]);
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 8000);
    };

    socket.onerror = () => {
      // silently ignore — dashboard still works without live alerts
    };

    return () => socket.close();
  }, []);

  return notifications;
}