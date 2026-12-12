"use client";
import { useMemo } from "react";
import { renderDiagram } from "@/lib/diagrams";

/* Renders one of the 33 SVG teaching diagrams, with an optional caption. */
export default function Diagram({ name, caption }) {
  const svg = useMemo(() => renderDiagram(name), [name]);
  if (!svg) return null;
  return (
    <figure className="fig">
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
