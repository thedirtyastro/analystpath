"use client";
/* Pip - drawn as line art so the mascot fits a calm, minimal page.
   moods: idle | happy | sad | think */
export default function Mascot({ mood = "idle", className = "", size }) {
  const happy = mood === "happy" || mood === "cheer";
  const sad = mood === "sad";
  const think = mood === "think";
  const style = size ? { width: size, height: size, flexBasis: size } : undefined;
  const ink = "#16181D", soft = "#C7CBD2", acc = "#2F7A63";
  return (
    <svg className={`mascot ${mood} ${className}`} style={style} viewBox="0 0 120 120"
      role="img" aria-label={`Pip the mascot, ${mood}`} fill="none"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 23c0-10 6-16 15-17 0 9-6 15-15 17Z" stroke={acc} strokeWidth="2.4" />
      <path d="M60 25v-6" stroke={acc} strokeWidth="2.4" />
      <rect x="20" y="26" width="80" height="75" rx="27" stroke={soft} strokeWidth="2.6" fill="#fff" />
      {happy ? (
        <>
          <path d="M40 51q6-7 12 0" stroke={ink} strokeWidth="3" />
          <path d="M68 51q6-7 12 0" stroke={ink} strokeWidth="3" />
          <path d="M52 63q8 8 16 0" stroke={ink} strokeWidth="3" />
        </>
      ) : (
        <>
          <circle cx="46" cy={sad ? 54 : 52} r="3.6" fill={ink} />
          <circle cx={think ? 76 : 74} cy={sad ? 54 : 52} r="3.6" fill={ink} />
          {sad
            ? <path d="M52 68q8-6 16 0" stroke={ink} strokeWidth="2.8" />
            : <path d="M52 64q8 6 16 0" stroke={ink} strokeWidth="2.8" />}
        </>
      )}
      {think && <><circle cx="100" cy="30" r="2.6" stroke={soft} strokeWidth="2" /><circle cx="109" cy="21" r="4.2" stroke={soft} strokeWidth="2" /></>}
      <rect x="41" y="77" width="38" height="17" rx="5" stroke={soft} strokeWidth="2.2" />
      <rect x="47" y="85" width="5" height="5" rx="1.4" fill={soft} />
      <rect x="57.5" y="82" width="5" height="8" rx="1.4" fill="#9BA2AD" />
      <rect x="68" y="79" width="5" height="11" rx="1.4" fill={acc} />
    </svg>
  );
}
