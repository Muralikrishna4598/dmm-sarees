import { createFileRoute } from "@tanstack/react-router";

import { AdminPageHeader } from "@/components/admin/controls";
import { BuyingRulesTab, IdentityTab, PricingTab } from "@/components/admin/settings/commerce";
import { CustomFieldsTab, SocialTab } from "@/components/admin/settings/growth";
import { NotificationsTab, PackingTab, PaymentsTab } from "@/components/admin/settings/operations";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Store Settings — Buying Rules, GST, Payments" },
      {
        name: "description",
        content:
          "Configure buying modes, minimum pieces, GST, freight, payment methods, COD, advance, packing video, viewing slots, notifications, social links and custom fields.",
      },
      { property: "og:title", content: "Store Settings — Buying Rules, GST, Payments" },
      {
        property: "og:description",
        content: "Every storefront rule in one console, applied live.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPage,
});

const TABS = [
  { value: "identity", label: "Identity" },
  { value: "buying", label: "Buying rules" },
  { value: "pricing", label: "GST & freight" },
  { value: "payments", label: "Payments" },
  { value: "packing", label: "Packing & slots" },
  { value: "notify", label: "Notifications" },
  { value: "social", label: "Social" },
  { value: "fields", label: "Custom fields" },
];

function SettingsPage() {
  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Configuration"
        title="Store settings"
        description="Nothing here is cosmetic: every switch rewrites what the storefront enforces. Changes save instantly to this browser."
      />

      <Tabs defaultValue="identity">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-sm bg-secondary/60 p-1">
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-sm px-2.5 py-1.5 text-[12px] data-[state=active]:bg-card"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="identity" className="mt-4">
          <IdentityTab />
        </TabsContent>
        <TabsContent value="buying" className="mt-4">
          <BuyingRulesTab />
        </TabsContent>
        <TabsContent value="pricing" className="mt-4">
          <PricingTab />
        </TabsContent>
        <TabsContent value="payments" className="mt-4">
          <PaymentsTab />
        </TabsContent>
        <TabsContent value="packing" className="mt-4">
          <PackingTab />
        </TabsContent>
        <TabsContent value="notify" className="mt-4">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="social" className="mt-4">
          <SocialTab />
        </TabsContent>
        <TabsContent value="fields" className="mt-4">
          <CustomFieldsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
