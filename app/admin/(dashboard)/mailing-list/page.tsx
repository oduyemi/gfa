import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import CardMail from "@/components/admin/Cards/CardMail";

export default async function MailingListPage() {
  return (
    <>
      <HeaderStats
        eyebrow="Audience management"
        contextLabel="Your community"
        title="Good ideas."
        highlight="Growing audiences."
        description="Manage your subscribers and build meaningful connections with people who want to hear from Go Far Agency."
        workspaceTitle="Audience overview"
        workspaceLabel="Community growth"
        workspaceStatus="Live overview"
        snapshotTitle="Subscriber snapshot"
        snapshotContext="Your mailing list at a glance"
      />

      <div className="relative z-10 -mt-24 flex flex-wrap">
        <div className="mb-12 w-full px-4">
          <CardMail />
        </div>
      </div>
    </>
  );
}
