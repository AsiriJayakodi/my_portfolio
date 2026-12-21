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
import Certification from "@/models/Certification";
import type { CertificationItem } from "@/components/Certifications/Certifications";
import {
  getCached,
  setCached,
  withTimeout,
  serializeCertification,
  LIGHTWEIGHT_CERT_PIPELINE,
  type RawCertDoc,
} from "@/lib/serverCache";

// Incremental Static Regeneration: the HTML is served from Vercel's CDN instead of
// waiting on a serverless cold start + MongoDB for every visit. Admin edits purge it
// on demand via revalidatePath("/") (see invalidateCache("ssr:home")).
export const revalidate = 300;

interface InitialPageAssets {
  logoUrl: string;
  heroImageSrc: string;
  initialCertifications?: CertificationItem[];
}

const SSR_CACHE_KEY = "ssr:home";
// Short-lived: ISR already caches the rendered page, this only dedupes concurrent regenerations
const SSR_CACHE_TTL_MS = 60 * 1000;

async function fetchInitialPageAssetsFromDb(): Promise<InitialPageAssets> {
  let logoUrl = "";
  const heroImageSrc = "/api/assets/profile-hero.png";
  let initialCertifications: CertificationItem[] | undefined = undefined;

  await connectToDatabase();
  const [profile, certDocs] = await Promise.all([
    Profile.findOne({}, { logoUrl: 1 }).lean<{ logoUrl?: string }>(),
    Certification.aggregate<RawCertDoc>(LIGHTWEIGHT_CERT_PIPELINE),
  ]);

  if (profile?.logoUrl) {
    logoUrl = profile.logoUrl;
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
