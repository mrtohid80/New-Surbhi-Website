import {
  getHeroShowcase,
  listProjects,
  listTestimonials,
} from "@/lib/data-service";
import { HeroSection } from "@/components/home/HeroSection";
import {
  AboutSection,
  TrustStrip,
} from "@/components/home/TrustAndAboutSections";
import { ServicesSection } from "@/components/home/ServicesSection";
import { HomePortfolioSection } from "@/components/home/HomePortfolioSection";
import { BeforeAfterSection } from "@/components/home/BeforeAfterSection";
import {
  HowWeBuildSection,
  WhyChooseUsSection,
} from "@/components/home/WhyUsAndProcess";
import {
  FaqSection,
  TestimonialsSection,
} from "@/components/home/TestimonialsAndFaq";
import { ContactSection } from "@/components/home/ContactSection";
import { CostEstimatorWizard } from "@/components/estimator/CostEstimatorWizard";
import { Reveal } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [projects, testimonials, heroShowcase] = await Promise.all([
    listProjects({ includePrivate: false }),
    listTestimonials(),
    getHeroShowcase(),
  ]);

  return (
    <>
      <HeroSection heroShowcase={heroShowcase} />
      <TrustStrip />
      <AboutSection />
      <ServicesSection />
      <HomePortfolioSection projects={projects} />

      {/* Embedded Construction Cost Estimator */}
      <section id="estimator" className="bg-surface-muted py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-widest text-amber-800">
              Instant Budget Calculator
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
              Interactive Construction{" "}
              <span className="text-amber-600">Cost Estimator</span>
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Configure your project type, built-up area, floors, and finishing
              grade to inspect a live itemized range and lock it directly into a
              quote request.
            </p>
          </Reveal>
          <CostEstimatorWizard />
        </div>
      </section>

      <BeforeAfterSection />
      <WhyChooseUsSection />
      <HowWeBuildSection />
      <TestimonialsSection testimonials={testimonials} />
      <FaqSection />
      <ContactSection />
    </>
  );
}
