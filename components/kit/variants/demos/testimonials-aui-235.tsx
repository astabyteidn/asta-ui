"use client";

import { FeaturedTestimonial } from "@/components/kit/variants/testimonials-aui-235";

export default function Demo() {
  return (
    <div className="flex min-h-[480px] w-full flex-col items-center justify-center gap-6 p-5 sm:p-8">
      <div className="text-center">
        <p className="text-[12.5px] font-medium text-mute">Customer stories</p>
        <p className="mt-1 text-[24px] tracking-[-0.025em] text-ink sm:text-[28px]">Teams that bill with Astabyte</p>
      </div>
      <FeaturedTestimonial />
    </div>
  );
}
