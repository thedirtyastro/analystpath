"use client";
/* Icon.jsx - one line-drawn icon set, 1.75px stroke, no emoji anywhere in the UI. */
const P = {
  path:     <><path d="M4 19h4l8-14h4"/><circle cx="4" cy="19" r="1.6"/><circle cx="20" cy="5" r="1.6"/></>,
  database: <><ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></>,
  chart:    <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
  python:   <><path d="M9 7h6"/><path d="M12 3h3a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3v2"/><path d="M15 17H9"/><circle cx="9" cy="6" r=".6" fill="currentColor"/><circle cx="15" cy="18" r=".6" fill="currentColor"/></>,
  rocket:   <><path d="M12 3c3 2 5 5.5 5 9l-3 3H10l-3-3c0-3.5 2-7 5-9Z"/><path d="M9 16l-2 4 4-1.5M15 16l2 4-4-1.5"/><circle cx="12" cy="10" r="1.6"/></>,
  cards:    <><rect x="7" y="4" width="13" height="16" rx="2.5"/><path d="M4 7.5v11A2.5 2.5 0 0 0 6.5 21H16"/></>,
  quiz:     <><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.7-.9 1.3v.5"/><circle cx="12" cy="16.6" r=".7" fill="currentColor"/></>,
  practice: <><path d="M8 7 4 12l4 5M16 7l4 5-4 5M13.5 5l-3 14"/></>,
  homework: <><rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M8 3v3M16 3v3M4 10h16"/><path d="M8.5 14.5l2 2 4-4"/></>,
  book:     <><path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2V5Z"/><path d="M19 17H6a2 2 0 0 0-2 2"/></>,
  grid:     <><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></>,
  user:     <><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></>,
  flame:    <><path d="M12 3s4.2 4.2 4.2 7.6a4.2 4.2 0 0 1-8.4 0c0-1 .3-1.9.8-2.7C7 9.3 5.5 11.3 5.5 14a6.5 6.5 0 0 0 13 0c0-5-6.5-11-6.5-11Z"/></>,
  bolt:     <><path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z"/></>,
  star:     <><path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 17l-5.5 2.8 1.1-6.1-4.4-4.3 6.1-.8L12 3Z"/></>,
  check:    <><path d="m4.5 12.5 5 5 10-11"/></>,
  lock:     <><rect x="4.5" y="10.5" width="15" height="10" rx="2.4"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></>,
  play:     <><path d="M7 4.5 19 12 7 19.5v-15Z"/></>,
  close:    <><path d="M6 6l12 12M18 6 6 18"/></>,
  sound:    <><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.5a8 8 0 0 1 0 11"/></>,
  mute:     <><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="m16 10 5 4M21 10l-5 4"/></>,
  arrowR:   <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  arrowL:   <><path d="M19 12H5M11 18l-6-6 6-6"/></>,
  clock:    <><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/></>,
  target:   <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></>,
  flag:     <><path d="M6 21V4"/><path d="M6 4.8h11l-2.2 3.6L17 12H6"/></>,
  layers:   <><path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/></>,
  flask:    <><path d="M9 3h6M10 3v5.2L5.6 16.4A2 2 0 0 0 7.4 19.4h9.2a2 2 0 0 0 1.8-3L14 8.2V3"/><path d="M7.6 13.6h8.8"/></>,
  spark:    <><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/><path d="m6.8 6.8 3 3M14.2 14.2l3 3M17.2 6.8l-3 3M9.8 14.2l-3 3"/></>,
  repeat:   <><path d="M4 11V9a4 4 0 0 1 4-4h9"/><path d="m14 2 3 3-3 3"/><path d="M20 13v2a4 4 0 0 1-4 4H7"/><path d="m10 22-3-3 3-3"/></>,
  eye:      <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></>,
  pen:      <><path d="M4 20h4L19 9a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/><path d="m14.5 6.5 3.5 3.5"/></>
};
export default function Icon({ name, className = "", size }) {
  const d = P[name] || P.spark;
  const style = size ? { width: size, height: size, flexBasis: size } : undefined;
  return (
    <svg className={`ico ${className}`} style={style} viewBox="0 0 24 24" aria-hidden="true">{d}</svg>
  );
}
export const ICON_NAMES = Object.keys(P);
