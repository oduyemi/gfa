import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import { CardMe } from "@/components/admin/Cards/CardMe";


export default function ProfileAdmin() {
  return (
    <>
      <HeaderStats
        eyebrow="Personal workspace"
        contextLabel="Your account"
        title="Your profile."
        highlight="Your workspace."
        description="Manage your personal details, profile photo, and account information from one place."
        showWorkspaceCard={false}
      />

      <div className="relative z-10 -mt-24 flex flex-wrap">
        <div className="mb-12 w-full">
          <CardMe />
        </div>
      </div>
    </>
  );
}
