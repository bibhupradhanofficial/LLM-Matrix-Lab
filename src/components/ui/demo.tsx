import React from "react";
import HoverStack from "@/components/ui/hover-stack";

export default function HoverStackDemo() {
  return (
    <section className="flex min-h-[500px] w-full flex-col items-center justify-center gap-[4vw] overflow-hidden bg-[#fff9ec] px-4 py-12 rounded-3xl border border-black/5">
      <div className="flex w-full flex-col items-center text-center text-[#1a1a1a]">
        <h2
          style={{ fontWeight: 300 }}
          className="text-3xl sm:text-4xl md:text-5xl tracking-tight"
        >
          Hover Stack Cards
        </h2>
        <p className="text-sm text-[#666666] mt-2 max-w-md">
          Interactive stacked cards with mouse-aware fan-out physics and smooth spring curves.
        </p>
      </div>

      <HoverStack />
    </section>
  );
}
