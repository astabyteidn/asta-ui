"use client";

import { InlineFieldList, type InlineField } from "@/components/kit/variants/inline-edit-aui-123";

const FIELDS: InlineField[] = [
  { id: "company", label: "Company", value: "Kopi Senja", required: true, autoComplete: "organization" },
  { id: "email", label: "Billing email", type: "email", value: "finance@kopisenja.id", required: true, autoComplete: "email" },
  { id: "plan", label: "Plan", type: "select", value: "Growth", options: ["Starter", "Growth", "Scale"] },
  { id: "budget", label: "Monthly budget", type: "number", value: "2500000", prefix: "Rp" },
  { id: "tax", label: "Tax ID (NPWP)", value: "", validate: (v) => (v && v.replace(/\D/g, "").length !== 15 ? "An NPWP has 15 digits." : undefined) },
  { id: "id", label: "Customer ID", value: "cus_8KQ2ZL", readOnly: true },
];

// Saving waits a moment. A company name with "test" in it is refused, to show the server error.
const save = (id: string, value: string) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (id === "company" && /test/i.test(value) ? reject(new Error("That name is taken by another workspace. Pick a different one.")) : resolve()), 700),
  );

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <InlineFieldList className="max-w-[560px]" fields={FIELDS} onSave={save} title="Kopi Senja · Customer" />
    </div>
  );
}
