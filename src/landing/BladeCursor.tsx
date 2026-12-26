import { useEffect, useRef } from "react";

type Point = { x: number; y: number; time: number };
const lifetime = 190;

// Draw a tapered ribbon through the recent pointer samples. The cursor itself
// follows the event directly so the tip always coincides with the click target.
export default function BladeCursor() {
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = overlay.current!;
    const root = layer.closest(".lf")!;
    const blade = layer.querySelector<SVGSVGElement>(".blade-tip")!;
    const ribbon = layer.querySelector("path[data-ribbon]")!;
    const edge = layer.querySelector("path[data-edge]")!;
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const points: Point[] = [];
    let frame = 0;

    function draw(now: number) {
      frame = 0;
      while (points.length && points[0].time < now - lifetime) points.shift();
      if (points.length < 2) {
        ribbon.removeAttribute("d");
        edge.removeAttribute("d");
        return;
      }
      const left: string[] = [], right: string[] = [];
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const a = points[i - 1] ?? p, b = points[i + 1] ?? p;
        const dx = b.x - a.x, dy = b.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const speed = length / Math.max(1, b.time - a.time);
        const fade = Math.max(0, 1 - (now - p.time) / lifetime);
        const width = Math.min(7, 2 + speed * 2) * fade * Math.sin(Math.PI * i / (points.length - 1));
        const nx = -dy / length * width, ny = dx / length * width;
        left.push(`${p.x + nx},${p.y + ny}`);
        right.push(`${p.x - nx},${p.y - ny}`);
      }
      ribbon.setAttribute("d", "M" + left.join(" L") + " L" + right.reverse().join(" L") + " Z");
      edge.setAttribute("d", "M" + left.join(" L"));
      const last = points[points.length - 1];
      ribbon.parentElement!.style.opacity = String(Math.min(1, (lifetime - now + last.time) / 90));
      frame = requestAnimationFrame(draw);
    }

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      points.length = 0;
      layer.hidden = true;
      root.classList.remove("blade-active");
      ribbon.removeAttribute("d");
      edge.removeAttribute("d");
    }

    function move(e: PointerEvent) {
      if (!enabled.matches || e.pointerType !== "mouse" || !(e.target instanceof Element) || !root.contains(e.target)) {
        if (!layer.hidden) clear();
        return;
      }
      const x = e.clientX, y = e.clientY, time = performance.now();
      blade.style.transform = `translate3d(${x - 4}px,${y - 4}px,0)`;
      blade.classList.toggle("blade-hover", !!e.target.closest("a,button,summary"));
      if (layer.hidden) {
        layer.hidden = false;
        root.classList.add("blade-active");
      }
      const last = points[points.length - 1];
      if (last && time - last.time > lifetime) points.length = 0;
      if (last && points.length) {
        const distance = Math.hypot(x - last.x, y - last.y);
        if (distance < 1) return;
        // Fill gaps from fast swipes and lower-frequency mice.
        const steps = Math.min(12, Math.ceil(distance / 12));
        for (let i = 1; i < steps; i++) {
          const k = i / steps;
          points.push({ x: last.x + k * (x - last.x), y: last.y + k * (y - last.y), time: last.time + k * (time - last.time) });
        }
      }
      points.push({ x, y, time });
      if (points.length > 72) points.splice(0, points.length - 72);
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("blur", clear, options);
    document.documentElement.addEventListener("pointerleave", clear, options);
    document.addEventListener("visibilitychange", clear, options);
    enabled.addEventListener("change", clear, options);
    return () => { controller.abort(); clear(); };
  }, []);

  return (
    <div ref={overlay} hidden aria-hidden="true" className="blade-overlay">
      <svg width="100%" height="100%">
        <g strokeLinejoin="round">
          <path data-ribbon="" fill="#160a29" stroke="#9b54ff" strokeWidth="2" />
          <path data-edge="" fill="none" stroke="#f0dfff" strokeWidth="1.4" />
        </g>
      </svg>
      <svg className="blade-tip" width="36" height="38" viewBox="0 0 36 38">
        <path d="M4 4 Q9 20 19 25 L24 20 Q17 11 4 4Z" fill="#10091e" stroke="#ceadff" strokeWidth="1.4" />
        <path d="M4 4 Q11 19 19 24 L21 22Z" fill="#9145ff" />
        <path d="M4 4 Q12 15 23 20" fill="none" stroke="#faf5ff" strokeWidth="1.2" />
        <path d="M21 23 L29 31" stroke="#10091e" strokeWidth="5" />
        <path d="M16 27 L26 17 M22 24 L29 31" stroke="#b77aff" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="29" cy="31" r="2.7" fill="#12091f" stroke="#e1c8ff" strokeWidth="1.4" />
      </svg>
    </div>
  );
}
