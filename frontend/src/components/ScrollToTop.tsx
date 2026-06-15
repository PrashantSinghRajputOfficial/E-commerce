import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { analyticsApi } from "@/lib/api";

// Generate or reuse a session ID stored in sessionStorage
function getSessionId(): string {
  let id = sessionStorage.getItem("vsid");
  if (!id) {
    id = Math.random().toString(36).substring(2);
    sessionStorage.setItem("vsid", id);
  }
  return id;
}

export default function ScrollToTop() {
  const { pathname, search } = useLocation();
  const tracked = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  // Track visitor once per session (skip admin routes)
  useEffect(() => {
    if (tracked.current || pathname.startsWith("/admin")) return;
    tracked.current = true;
    const sessionId = getSessionId();
    analyticsApi.track(sessionId).catch(() => {});
  }, []);

  return null;
}
