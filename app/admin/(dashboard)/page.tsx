import { connection } from "next/server";
import { dbConnect } from "@/utils/db";
import Enquiry, { EnquiryStatus } from "@/models/enquiry.model";
import MailingList from "@/models/mailinglist.model";
import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import { getDashboardStats } from "@/components/admin/Headers/headerStatsConfig";
import { CardLineChart } from "@/components/admin/Cards/CardLineChart";
import { CardBarChart } from "@/components/admin/Cards/CardBarChart";
import { CardEnquirySources } from "@/components/admin/Cards/CardEnquirySources";
import { CardEnquiryTraffic } from "@/components/admin/Cards/CardEnquiryTraffic";

export default async function DashboardPage() {
  await connection();
  await dbConnect();
  const [
    totalEnquiries,
    pendingEnquiries,
    treatedEnquiries,
    totalSubscribers,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({
      status: EnquiryStatus.PENDING,
    }),
    Enquiry.countDocuments({
      status: EnquiryStatus.TREATED,
    }),
    MailingList.countDocuments(),
  ]);

  const stats = getDashboardStats({
    totalEnquiries,
    pendingEnquiries,
    treatedEnquiries,
    totalSubscribers,
  });

  return (
    <>
      <HeaderStats
        eyebrow="Your workspace"
        contextLabel="Dashboard overview"
        title="Every connection."
        highlight="Every opportunity."
        description="A clear view of the enquiries and audience activity helping Go Far Agency move forward."
        workspaceTitle="Engagement overview"
        workspaceLabel="Agency performance"
        workspaceStatus="Live overview"
        snapshotTitle="Engagement snapshot"
        snapshotContext="Your activity at a glance"
        stats={stats}
      />

      <div className="relative z-10 -mt-24 space-y-4">
        <div className="flex flex-wrap">
          <div className="mb-12 w-full px-4 xl:mb-0 xl:w-8/12">
            <CardLineChart />
          </div>

          <div className="w-full px-4 xl:w-4/12">
            <CardBarChart />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap">
          <div className="mb-12 w-full px-4 xl:mb-0 xl:w-8/12">
            <CardEnquirySources />
          </div>

          <div className="w-full px-4 xl:w-4/12">
            <CardEnquiryTraffic />
          </div>
        </div>
      </div>
    </>
  );
}