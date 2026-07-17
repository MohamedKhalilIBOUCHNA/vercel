import { createClient } from "@/lib/supabase/server";
import FAQClient from "./faq-client";

export default async function FAQPage() {
  const supabase = await createClient();

  const { data: faqs, error } = await supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error loading FAQs:", error);
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold">FAQ</h1>
        <p className="text-red-500">Error loading FAQs. Please try again later.</p>
        <p className="text-sm text-gray-500">{error.message}</p>
      </div>
    );
  }

  return <FAQClient faqs={faqs || []} />;
}
