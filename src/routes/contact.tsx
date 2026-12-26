import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { baseTrackingPayload, postTrackingEvent } from "@/lib/form-tracking";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact the Loom House — Wholesale Enquiries" },
      {
        name: "description",
        content:
          "Talk to the weaver-relations desk about bundle sheets, commissions, GST invoicing and dispatch. Reply within one working day.",
      },
      { property: "og:title", content: "Contact the Loom House — Wholesale Enquiries" },
      {
        property: "og:description",
        content: "Bundle sheets, commissions and dispatch questions — answered in a day.",
      },
    ],
  }),
  component: ContactPage,
});

const FAQ = [
  {
    q: "What is the minimum order?",
    a: "Six pieces per order, mixed across any designs. A bundle counts as its full piece count, so one bundle of six already meets the minimum.",
  },
  {
    q: "Do you sell retail or single pieces?",
    a: "No. We are a wholesale house only — every invoice is a B2B GST invoice with a piece-wise packing list.",
  },
  {
    q: "How does the viewing slot work?",
    a: "After you confirm an order, book a 30-minute video call or showroom visit. We lay out the exact pieces under daylight; you can swap designs on the call before paying.",
  },
  {
    q: "What is the packing video?",
    a: "On request we record every piece, the count and the sealed box, then share the clip on WhatsApp before dispatch. Standard packing skips the video and ships a day sooner.",
  },
  {
    q: "When can I return a saree?",
    a: "Only for genuine weaving defects, colour mismatch against the approved sample, or transit damage — raised within 7 days of delivery with photos. We arrange pickup and credit at the invoice rate.",
  },
  {
    q: "How is freight calculated?",
    a: "Free above ₹25,000 order value. Below that a flat ₹850 is added. If a dispatch misses the promised date, freight is on us.",
  },
];

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    business: "",
    phone: "",
    email: "",
    city: "",
    message: "",
  });

  const valid =
    form.name.trim().length > 1 &&
    form.business.trim().length > 1 &&
    /^[0-9+\s-]{10,15}$/.test(form.phone.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  const set =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="eyebrow text-clay">Talk to the house</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Contact & wholesale enquiries</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Tell us your city, counter size and the designs you liked. The weaver-relations desk replies
        within one working day with a bundle sheet and dispatch dates.
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
          <h2 className="font-display text-xl">Send an enquiry</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Your name
              </Label>
              <Input
                value={form.name}
                onChange={set("name")}
                placeholder="Venkatesh Iyer"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Business name
              </Label>
              <Input
                value={form.business}
                onChange={set("business")}
                placeholder="Sri Lakshmi Silks"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Mobile
              </Label>
              <Input
                value={form.phone}
                onChange={set("phone")}
                placeholder="98450 22110"
                inputMode="tel"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Email
              </Label>
              <Input
                value={form.email}
                onChange={set("email")}
                placeholder="orders@shop.in"
                type="email"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                City
              </Label>
              <Input
                value={form.city}
                onChange={set("city")}
                placeholder="Bengaluru"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                What do you need?
              </Label>
              <Textarea
                value={form.message}
                onChange={set("message")}
                placeholder="We run two counters in Chickpet. Looking for 4 bundles of temple-border maroon and 2 bundles of emerald for the wedding season."
                className="mt-1.5 rounded-sm"
              />
            </div>
          </div>

          <Button
            className="mt-4 w-full rounded-sm sm:w-auto"
            disabled={!valid}
            onClick={() => {
              setSent(true);
              toast.success("Enquiry noted", {
                description: "Our desk replies within one working day.",
              });
              postTrackingEvent(
                baseTrackingPayload({
                  formId: "wholesale-enquiry",
                  formName: "Wholesale Enquiry",
                  formData: {
                    first_name: form.name,
                    organization: form.business,
                    phone: form.phone,
                    email: form.email,
                    city: form.city,
                    calendar_notes: form.message,
                  },
                  formLabels: {
                    first_name: "Your name",
                    organization: "Business name",
                    phone: "Mobile",
                    email: "Email",
                    city: "City",
                    calendar_notes: "What do you need?",
                  },
                }),
              );
              setForm({ name: "", business: "", phone: "", email: "", city: "", message: "" });
            }}
          >
            <Send className="size-4" /> Send enquiry
          </Button>
          {sent && (
            <p className="mt-2 text-[11.5px] text-leaf">
              Thanks — your enquiry is logged. This preview keeps it in the browser only.
            </p>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">The loom house</h2>
            <ul className="mt-3 space-y-3 text-[12.5px] text-muted-foreground">
              <li className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-clay" />
                Loom House, 14 Silk Market Road, Dharmavaram, Andhra Pradesh 515671
              </li>
              <li className="flex gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-clay" />
                +91 90000 11221 · weaver-relations desk
              </li>
              <li className="flex gap-2">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-clay" />
                WhatsApp +91 90000 11221 (viewing slots and packing videos)
              </li>
              <li className="flex gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-clay" />
                wholesale@dharmavaramloomhouse.in
              </li>
              <li className="flex gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-clay" />
                Mon–Sat, 9:00 am – 7:00 pm IST
              </li>
            </ul>
          </div>

          <div className="rounded-sm border border-border bg-secondary/40 p-4">
            <p className="eyebrow text-clay">Trade details</p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              {[
                ["Legal name", "Dharmavaram Loom House"],
                ["GSTIN", "37ABCDE1234F1Z5"],
                ["Bank", "HDFC Bank · A/c 50100234567890"],
                ["IFSC", "HDFC0001234"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl sm:text-3xl">Wholesale questions</h2>
        <Accordion
          type="single"
          collapsible
          className="mt-4 rounded-sm border border-border bg-card"
        >
          {FAQ.map((item) => (
            <AccordionItem key={item.q} value={item.q} className="px-4">
              <AccordionTrigger className="text-left text-[13.5px] font-medium hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-[12.5px] leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
