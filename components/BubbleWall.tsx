// Glossy balls drifting slowly behind every page (behind the glass panels).
// Pure CSS animation; stops for "reduce motion".
const balls = [
  { c: "b-blue", size: 110, left: "8%", top: "30%", anim: "f1 28s ease-in-out -6s infinite" },
  { c: "b-red", size: 70, left: "30%", top: "62%", anim: "f2 24s ease-in-out -12s infinite" },
  { c: "b-yellow", size: 140, left: "58%", top: "40%", anim: "f3 31s ease-in-out -3s infinite" },
  { c: "b-green", size: 90, left: "80%", top: "70%", anim: "f4 26s ease-in-out -17s infinite" },
  { c: "b-blue", size: 56, left: "70%", top: "18%", anim: "f2 22s ease-in-out -9s infinite" },
  { c: "b-yellow", size: 44, left: "20%", top: "84%", anim: "f3 20s ease-in-out -14s infinite" },
  { c: "b-red", size: 120, left: "44%", top: "88%", anim: "f1 33s ease-in-out -21s infinite" },
  { c: "b-green", size: 64, left: "12%", top: "56%", anim: "f4 27s ease-in-out -4s infinite" },
  { c: "b-blue", size: 80, left: "88%", top: "44%", anim: "f3 29s ease-in-out -11s infinite" },
  { c: "b-red", size: 40, left: "52%", top: "24%", anim: "f4 21s ease-in-out -2s infinite" },
  { c: "b-blue", size: 76, left: "16%", top: "5%", anim: "f3 25s ease-in-out -7s infinite" },
  { c: "b-red", size: 30, left: "15%", top: "88%", anim: "f1 36s ease-in-out -13s infinite" },
  { c: "b-yellow", size: 24, left: "5%", top: "13%", anim: "f2 25s ease-in-out -16s infinite" },
  { c: "b-green", size: 60, left: "5%", top: "73%", anim: "f2 35s ease-in-out -13s infinite" },
  { c: "b-blue", size: 30, left: "59%", top: "77%", anim: "f3 18s ease-in-out -24s infinite" },
  { c: "b-red", size: 96, left: "22%", top: "91%", anim: "f4 28s ease-in-out -8s infinite" },
  { c: "b-yellow", size: 30, left: "29%", top: "45%", anim: "f1 20s ease-in-out -12s infinite" },
  { c: "b-green", size: 24, left: "47%", top: "46%", anim: "f3 19s ease-in-out -23s infinite" },
  { c: "b-blue", size: 48, left: "70%", top: "17%", anim: "f4 20s ease-in-out -17s infinite" },
  { c: "b-red", size: 36, left: "82%", top: "81%", anim: "f3 36s ease-in-out -6s infinite" },
  { c: "b-yellow", size: 76, left: "10%", top: "7%", anim: "f2 27s ease-in-out -2s infinite" },
  { c: "b-green", size: 96, left: "31%", top: "14%", anim: "f4 26s ease-in-out -14s infinite" },
  { c: "b-blue", size: 76, left: "48%", top: "22%", anim: "f3 29s ease-in-out -6s infinite" },
  { c: "b-red", size: 76, left: "36%", top: "91%", anim: "f1 23s ease-in-out -17s infinite" },
  { c: "b-yellow", size: 76, left: "33%", top: "22%", anim: "f4 30s ease-in-out -8s infinite" },
  { c: "b-green", size: 76, left: "90%", top: "73%", anim: "f2 28s ease-in-out -26s infinite" },
];

export default function BubbleWall() {
  return (
    <div aria-hidden="true" className="bubblewall pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {balls.map((b, i) => (
        <div
          key={i}
          className={`ball ${b.c}`}
          style={{ width: b.size, height: b.size, left: b.left, top: b.top, animation: b.anim }}
        />
      ))}
    </div>
  );
}
