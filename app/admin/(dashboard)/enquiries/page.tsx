import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import { CardTable } from "@/components/admin/Cards/CardTable";

export default async function EnquiriesPage() {
  return (
    <>
      <HeaderStats
        eyebrow="Enquiry management"
        contextLabel="Your opportunities"
        title="Every conversation."
        highlight="A new possibility."
        description="Keep track of incoming enquiries, follow up on opportunities, and manage every conversation with care."
        workspaceTitle="Enquiry overview"
        workspaceLabel="Relationship management"
        workspaceStatus="Live overview"
        snapshotTitle="Enquiry snapshot"
        snapshotContext="Your enquiry activity at a glance"
      />

      <div className="relative z-10 -mt-24 flex flex-wrap">
        <div className="mb-12 w-full px-4">
          <CardTable />
        </div>
      </div>
    </>
  );
}
