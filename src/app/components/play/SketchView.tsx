import { strokePath, type SmallSketch } from "@/lib/sketch";

/** A finished drawing, cropped to whatever was drawn. */
export default function SketchView({ sketch, label = "The drawing" }: { sketch: SmallSketch; label?: string }) {
  if (!sketch.box) {
    return (
      <p className="grid min-h-32 place-items-center rounded-[1.75rem] bg-white px-4 text-center text-[#6b635a]">
        An empty page. Very modern.
      </p>
    );
  }
  return (
    <svg
      viewBox={sketch.box}
      role="img"
      aria-label={label}
      className="mx-auto max-h-64 w-full rounded-[1.75rem] bg-white"
    >
      {sketch.strokes.map((stroke, i) => (
        <path
          key={i}
          d={strokePath(stroke)}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
