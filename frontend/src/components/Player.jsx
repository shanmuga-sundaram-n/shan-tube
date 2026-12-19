import React, { useEffect, useRef } from 'react';

const API_SRC = 'https://www.youtube.com/iframe_api';
let apiPromise;

/** Loads the official YouTube IFrame Player API once. */
export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const s = document.createElement('script');
      s.src = API_SRC;
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

export const PLAYER_HOST = 'https://www.youtube-nocookie.com';
export const PLAYER_VARS = { rel: 0, autoplay: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3 };
const STATE_ENDED = 0;
const EMBED_BLOCKED = [101, 150];

/**
 * Official embed via the IFrame API on youtube-nocookie.com. Never autoplays.
 * onEnded fires when playback finishes so the parent can remove the iframe
 * (the only way to keep end-screen suggestions from showing).
 */
export default function Player({ videoId, onEnded, onEmbedBlocked, onError, loadApi = loadYouTubeApi }) {
  const mountRef = useRef(null);
  const handlers = useRef({});
  handlers.current = { onEnded, onEmbedBlocked, onError };

  useEffect(() => {
    let player;
    let cancelled = false;
    loadApi().then((YT) => {
      if (cancelled || !mountRef.current) return;
      const target = document.createElement('div');
      mountRef.current.appendChild(target);
      player = new YT.Player(target, {
        host: PLAYER_HOST,
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { ...PLAYER_VARS, origin: window.location.origin },
        events: {
          onStateChange: (e) => {
            if (e.data === STATE_ENDED) handlers.current.onEnded?.();
          },
          onError: (e) => {
            if (EMBED_BLOCKED.includes(e.data)) handlers.current.onEmbedBlocked?.();
            else handlers.current.onError?.(e.data);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      try {
        player?.destroy();
      } catch {
        /* player already gone */
      }
    };
  }, [videoId, loadApi]);

  return <div ref={mountRef} className="aspect-video w-full overflow-hidden rounded-card bg-black [&>iframe]:h-full [&>iframe]:w-full" data-testid="player" />;
}
