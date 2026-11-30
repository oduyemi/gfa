import type { Metadata } from "next";
import CardAdmin from "@/components/admin/Cards/CardAdmin";
import { HeaderStats } from "@/components/admin/Headers/HeaderStats";

export const metadata: Metadata = {
  title: "Manage Admins | Go Far Agency",
  description: "Manage GFA accounts and administrator permissions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ManageAdminPage() {
  return (
    <>
      <HeaderStats
        eyebrow="GFA / Account management"
        contextLabel="Access control"
        title="People who lead."
        highlight="Permissions that matter."
        description="Manage your agency accounts, oversee administrator access, and maintain control over who can manage your GFA workspace."
        snapshotTitle="Account overview"
        snapshotContext="ACCOUNTS / PERMISSIONS"
        workspaceTitle="Access management"
        workspaceLabel="Administrator workspace"
      />

      <div className="relative z-10 -mt-24">
        <CardAdmin />
      </div>
    </>
  );
}