"use client";
import { useState } from "react";
import { highlight } from "@/lib/highlight";
import { sfx } from "@/lib/sfx";

export default function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    sfx.tap();
    try {
      navigator.clipboard.writeText(code.src).then(
        () => { setCopied(true); setTimeout(() => setCopied(false), 1400); },
        () => setCopied(false)
      );
    } catch (e) { /* clipboard can be blocked */ }
  };
  return (
    <div className="pre">
      <button className="cp" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      <pre dangerouslySetInnerHTML={{ __html: highlight(code.src, code.lang) }} />
    </div>
  );
}
