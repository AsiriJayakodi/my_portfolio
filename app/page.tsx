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
import {
  getCached,
  setCached,
  withTimeout,
  serializeCertification,
  type RawCertDoc,
} from "@/lib/serverCache";

export const dynamic = "force-dynamic";

interface InitialPageAssets {
  logoUrl: string;
  heroImageSrc: string;
  initialCertifications?: CertificationItem[];
}

const SSR_CACHE_KEY = "ssr:home";
const SSR_CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchInitialPageAssetsFromDb(): Promise<InitialPageAssets> {
  let logoUrl = "";
  let heroImageSrc = "/api/assets/profile-hero.png";
  let initialCertifications: CertificationItem[] | undefined = undefined;

  await connectToDatabase();
  const [profile, heroAsset, certDocs] = await Promise.all([
    Profile.findOne({}, { logoUrl: 1 }).lean<{ logoUrl?: string }>(),
    SiteAsset.findOne({ name: "profile-hero.png" }, { contentType: 1, base64: 1 }).lean<{
      contentType?: string;
      base64?: string;
    }>(),
    Certification.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean<RawCertDoc[]>(),
  ]);

  if (profile?.logoUrl) {
    logoUrl = profile.logoUrl;
  }
  if (heroAsset?.base64 && heroAsset?.contentType) {
    heroImageSrc = `data:${heroAsset.contentType};base64,${heroAsset.base64}`;
  }
  if (Array.isArray(certDocs) && certDocs.length > 0) {
    initialCertifications = certDocs.map((doc) => serializeCertification(doc));
  }

  const result: InitialPageAssets = { logoUrl, heroImageSrc, initialCertifications };
  setCached(SSR_CACHE_KEY, result, SSR_CACHE_TTL_MS);
  return result;
}

async function getInitialPageAssets(): Promise<InitialPageAssets> {
  const cached = getCached<InitialPageAssets>(SSR_CACHE_KEY);
  if (cached) {
    return cached;
  }

  const fallback: InitialPageAssets = {
    logoUrl: "",
    heroImageSrc: "/api/assets/profile-hero.png",
    initialCertifications: undefined,
  };

  try {
    return await withTimeout(fetchInitialPageAssetsFromDb(), 2500, fallback);
  } catch {
    return fallback;
  }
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
