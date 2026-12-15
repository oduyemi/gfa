import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { Hero } from "@/components/home/Hero";
import { GFAPerspective } from "@/components/home/GFAPerspective";
import { HowItWorksPreview } from "@/components/home/HowItWorksPreview";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { Testimonials } from "@/components/home/Testimonials";
import { TrustStrip } from "@/components/home/TrustStrip";
import { NewsletterCTA } from "@/components/shared/NewsletterCTA";
import { publishedTestimonials } from "@/data/testimonials";

export default function Home() {
  return (
    <main>
      <Hero />
      <TrustStrip />
      <div className="mt-[-4%]">
        <ServicesOverview />
      </div>
      <FeaturedProjects projects={[]} />
      <div className="mt-[-6.4%]">
        <Testimonials testimonials={publishedTestimonials} />
      </div>
      <div className="mt-[-5%]">
        <HowItWorksPreview />
      </div>
      {/* <div className="mt-[-2.4%]">
        <NewsletterCTA />
      </div> */}
      <div className="mt-[-3%]">
        <GFAPerspective />
      </div>
    </main>
  );
}