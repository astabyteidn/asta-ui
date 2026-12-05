"use client";

import { TestimonialWall } from "@/components/kit/variants/testimonials-aui-236";

export default function Demo() {
  return (
    <div className="flex min-h-[520px] w-full items-start justify-center bg-paper p-5 sm:p-8">
      <TestimonialWall label="Loved by teams who bill" average={4.8} total="1.240" initial={5} />
    </div>
  );
}
