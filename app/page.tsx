import Hero from "@/components/Hero/Hero";
import About from "@/components/About/About";
import HeroAboutStage from "@/components/HeroAboutStage/HeroAboutStage";
import Skills from "@/components/Skills/Skills";
import Projects from "@/components/Projects/Projects";
import Experience from "@/components/Experience/Experience";
import Certifications from "@/components/Certifications/Certifications";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import Contact from "@/components/Contact/Contact";
import FloatingBrandLogo from "@/components/FloatingBrandLogo/FloatingBrandLogo";
import GsapPortfolioMotion from "@/components/GsapPortfolioMotion";
import connectToDatabase from "@/lib/db";
import Profile from "@/models/Profile";
import SiteAsset from "@/models/SiteAsset";
import Certification from "@/models/Certification";
import type { CertificationItem } from "@/components/Certifications/Certifications";

export const dynamic = "force-dynamic";

const globalForHero = globalThis as typeof globalThis & {
  __cachedHeroImageSrc?: string;
};

async function getInitialPageAssets() {
  let logoUrl = "";
  let heroImageSrc = globalForHero.__cachedHeroImageSrc || "/api/assets/profile-hero.png";
  let initialCertifications: CertificationItem[] | undefined = undefined;
  try {
    await connectToDatabase();
    const [profile, heroAsset, certDocs] = await Promise.all([
      Profile.findOne({}, { logoUrl: 1 }).lean<{ logoUrl?: string }>(),
      globalForHero.__cachedHeroImageSrc
        ? Promise.resolve(null)
        : SiteAsset.findOne({ name: "profile-hero.png" }, { contentType: 1, base64: 1 }).lean<{
            contentType?: string;
            base64?: string;
          }>(),
      Certification.find({})
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean<Array<{
          _id: unknown;
          title?: string;
          issuer?: string;
          issueDate?: string;
          expiryDate?: string;
          credentialId?: string;
          credentialUrl?: string;
          imageUrl?: string;
          description?: string;
          skills?: string[];
          displayOrder?: number;
        }>>(),
    ]);
    if (profile?.logoUrl) {
      logoUrl = profile.logoUrl;
    }
    if (heroAsset?.base64 && heroAsset?.contentType) {
      heroImageSrc = `data:${heroAsset.contentType};base64,${heroAsset.base64}`;
      globalForHero.__cachedHeroImageSrc = heroImageSrc;
    }
    if (Array.isArray(certDocs) && certDocs.length > 0) {
      initialCertifications = certDocs.map((doc) => ({
        _id: String(doc._id),
        title: doc.title || "",
        issuer: doc.issuer || "",
        issueDate: doc.issueDate || "",
        expiryDate: doc.expiryDate || "",
        credentialId: doc.credentialId || "",
        credentialUrl: doc.credentialUrl || "",
        imageUrl: doc.imageUrl || "",
        description: doc.description || "",
        skills: Array.isArray(doc.skills) ? doc.skills : [],
        displayOrder: typeof doc.displayOrder === "number" ? doc.displayOrder : 0,
      }));
    }
  } catch {
    // Fallback to client/API fetch if DB read fails
  }
  return { logoUrl, heroImageSrc, initialCertifications };
}

export default async function Home() {
  const { logoUrl, heroImageSrc, initialCertifications } = await getInitialPageAssets();

  return (
    <main>
      <GsapPortfolioMotion />
      <FloatingBrandLogo initialLogoUrl={logoUrl} />
      <HeroAboutStage
        hero={<Hero isAdmin={false} initialHeroImageSrc={heroImageSrc} />}
        about={<About sectionId="about-content" />}
        next={<Skills isAdmin={false} />}
      />
      <Projects isAdmin={false} />
      <Experience />
      <Certifications isAdmin={false} initialCertifications={initialCertifications} />
      <BlogArticle isAdmin={false} />
      <Contact />
    </main>
  );
}
