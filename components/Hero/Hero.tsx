"use client";
import styles from "./Hero.module.css";
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { useLenis } from "lenis/react";
import { Download, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { fetchProfileData, clearProfileCache } from '@/lib/profileClient';
import dynamic from 'next/dynamic';
import { getImageProps } from 'next/image';
import ErrorBoundary from '@/components/ErrorBoundary';

const Hero3DBackground = dynamic(
  () => import('@/components/ThreeScene/Hero3DBackground'),
  { ssr: false, loading: () => null }
);

const HERO_IMAGE_FALLBACK = "/api/assets/profile-hero.png";

/**
 * Responsive WebP srcSet for the hero portrait (intrinsic 764x1024) via the Next.js image
 * optimizer, so phones download a small WebP instead of the ~620 KB source PNG.
 * Spread onto the existing plain <img> so its styling and layout stay exactly the same.
 */
function getHeroImageAttrs(src: string) {
  if (!src.startsWith("/api/assets/") || src.includes("?")) return { src };
  try {
    const { props } = getImageProps({
      src,
      alt: "",
      width: 764,
      height: 1024,
      sizes: "(max-width: 960px) 82vw, 585px",
    });
    return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
  } catch {
    return { src };
  }
}

const subscribe = () => () => { };
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const ROLES = [
  'IT Undergraduate',
  'Full Stack Developer',
  'Cloud & Serverless',
  'IoT Developer',
];

const NAV_CARDS = [
  { id: 'about', index: '01', title: 'About', subtitle: 'Background & story', slot: 'left1' },
  { id: 'skills', index: '02', title: 'Skills', subtitle: 'Tech stack & tools', slot: 'left2' },
  { id: 'projects', index: '03', title: 'Projects', subtitle: 'Featured builds', slot: 'left3' },
  { id: 'experience', index: '04', title: 'Experience', subtitle: 'Journey & roles', slot: 'left4' },
  { id: 'certifications', index: '05', title: 'Certifications', subtitle: 'Verified credentials', slot: 'right1' },
  { id: 'blogs-articles', index: '06', title: 'Articles', subtitle: 'Writing & notes', slot: 'right2' },
  { id: 'contact', index: '07', title: 'Contact', subtitle: 'Let’s connect', slot: 'right3' },
] as const;

function useTypewriter(items: string[], speed = 80) {
  const [display, setDisplay] = useState('');
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!items || items.length === 0) return;
    const current = items[idx % items.length];
    if (!current) return;
    const delay = deleting ? speed / 2 : charIdx === current.length ? 1800 : speed;
    const timer = setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setDisplay(current.slice(0, charIdx + 1));
        setCharIdx(c => c + 1);
      } else if (!deleting && charIdx === current.length) {
        setDeleting(true);
      } else if (deleting && charIdx > 0) {
        setDisplay(current.slice(0, charIdx - 1));
        setCharIdx(c => c - 1);
      } else {
        setDeleting(false);
        setIdx(i => (i + 1) % items.length);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [display, deleting, charIdx, idx, items, speed]);

  return display;
}

interface ProfileData {
  name: string;
  titles: string[];
  bio: string;
  intro: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  resumeUrl: string;
  avatarUrl?: string;
  cgpaVal?: string;
}

export default function Hero({
  isAdmin = false,
  initialHeroImageSrc,
}: {
  isAdmin?: boolean;
  initialHeroImageSrc?: string;
}) {
  const lenis = useLenis();
  const isClient = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme') as 'dark' | 'light' | null;
    if (current) setTheme(current);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch { }
  };

  const handleDownloadCV = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch('/api/cv/download');
      if (!res.ok) {
        throw new Error('CV not available');
      }

      const disposition = res.headers.get('content-disposition');
      let filename = 'Asiri-Indrajith-Jayakodi-CV.pdf';
      if (disposition && disposition.indexOf('attachment') !== -1) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('CV is currently unavailable.');
    } finally {
      setDownloading(false);
    }
  };

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formTitles, setFormTitles] = useState('');
  const [formIntro, setFormIntro] = useState('');
  const [formBio, setFormBio] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formResumeUrl, setFormResumeUrl] = useState('');
  const [formGithub, setFormGithub] = useState('');
  const [formLinkedin, setFormLinkedin] = useState('');

  const loadProfile = async (force = false) => {
    try {
      const data = await fetchProfileData(force);
      if (data) {
        setProfile(data);
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    loadProfile();

    const handleProfileUpdate = () => {
      clearProfileCache();
      loadProfile(true);
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  const openFormModal = () => {
    if (profile) {
      setFormName(profile.name || '');
      setFormTitles(profile.titles ? profile.titles.join(', ') : '');
      setFormIntro(profile.intro || '');
      setFormBio(profile.bio || '');
      setFormEmail(profile.email || '');
      setFormPhone(profile.phone || '');
      setFormLocation(profile.location || '');
      setFormResumeUrl(profile.resumeUrl || '');
      setFormGithub(profile.github || '');
      setFormLinkedin(profile.linkedin || '');
    }
    setShowModal(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const titlesArray = formTitles.split(',').map(t => t.trim()).filter(t => t.length > 0);

    const payload = {
      name: formName,
      titles: titlesArray,
      intro: formIntro,
      bio: formBio,
      email: formEmail,
      phone: formPhone,
      location: formLocation,
      resumeUrl: formResumeUrl,
      github: formGithub,
      linkedin: formLinkedin,
      avatarUrl: profile?.avatarUrl,
    };

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        // Refresh page to load updated profile across all components (Navbar, Hero, About, Contact)
        window.location.reload();
      } else {
        alert('Failed to save profile details');
      }
    } catch {
      alert('An error occurred during save');
    }
  };

  const rolesToUse = profile?.titles && profile.titles.length > 0 ? profile.titles : ROLES;
  const role = useTypewriter(rolesToUse);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouse = useCallback((e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      setCursor({ x: cx, y: cy });

      const normX = (cx - rect.width / 2) / (rect.width / 2);
      const normY = (cy - rect.height / 2) / (rect.height / 2);

      setTilt({
        rx: -normY * 1.2,
        ry: normX * 1.2,
        tx: normX * 3,
        ty: normY * 3,
      });
    }
  }, []);

  const scrollToSection = useCallback(
    (e: React.MouseEvent, sectionId: string) => {
      e.preventDefault();

      let targetEl: HTMLElement | null = null;
      if (sectionId === "skills") {
        targetEl =
          document.querySelector<HTMLElement>('[data-skills-wrap="true"]') ||
          document.getElementById("skills");
      } else {
        targetEl = document.getElementById(sectionId);
      }
      if (!targetEl) return;

      const targetY = Math.max(
        0,
        Math.round(targetEl.getBoundingClientRect().top + window.scrollY)
      );

      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${sectionId}`);
      }

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (lenis && !prefersReduced) {
        lenis.scrollTo(targetY, {
          duration: 1.0,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
          force: true,
        });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
    },
    [lenis]
  );

  const nameToUse = profile?.name || "Asiri Indrajith Jayakodi";

  return (
    <section id="hero" ref={ref} onMouseMove={handleMouse} className={styles.heroSection}>
      {/* Subtle grid + instant SSR starfield before WebGL finishes initializing */}
      <div className={styles.gridOverlay} />
      <div className={styles.heroInstantStars} aria-hidden="true" />

      {/* React Three Fiber 3D background */}
      {isClient && (
        <ErrorBoundary>
          <Hero3DBackground />
        </ErrorBoundary>
      )}

      {/* Radial spotlight */}
      <div className={styles.spotlight} style={{
        background: `radial-gradient(600px circle at ${cursor.x}px ${cursor.y}px, rgba(255,255,255,0.03) 0%, transparent 70%)`
      }} />

      {/* Subtle theme toggle in corner since top navbar is removed */}
      <button
        type="button"
        onClick={toggleTheme}
        className={styles.floatingThemeBtn}
        aria-label="Toggle Theme"
        title="Toggle Theme"
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      {/* Main content */}
      <div className={styles.container}>
        <div className={styles.centerStage}>
          {/* Center portrait + floating glassmorphism navigation cards */}
          <div className={styles.portraitHub}>
            <div className={styles.portraitZoomLayer}>
              <div
                className={styles.portraitFrame}
                style={{
                  transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.tx}px, ${tilt.ty}px, 0)`,
                  transition: 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  {...getHeroImageAttrs(initialHeroImageSrc || HERO_IMAGE_FALLBACK)}
                  alt={profile?.name || "Asiri Indrajith"}
                  className={styles.portraitImg}
                  fetchPriority="high"
                  decoding="sync"
                />
              </div>
            </div>

            {/* Animated shadcn glassmorphism navigation cards */}
            <nav className={styles.navCardsLayer} aria-label="Section Navigation">
              {NAV_CARDS.map((card, idx) => {
                const isLeft = card.slot.startsWith('left');
                return (
                  <div
                    key={card.id}
                    className={`${styles.navCardScrollWrap} ${styles[card.slot]} ${isLeft ? styles.scrollDriftLeft : styles.scrollDriftRight
                      }`}
                  >
                    <a
                      href={`#${card.id}`}
                      className={styles.navCardLink}
                      onClick={(e) => scrollToSection(e, card.id)}
                    >
                      <Card
                        className={styles.navGlassCard}
                        style={{ animationDelay: `${idx * 0.4}s` }}
                      >
                        <CardHeader>
                          <span className={styles.navCardIndex}>{card.index}</span>
                          <CardTitle>{card.title}</CardTitle>
                          <CardDescription>{card.subtitle}</CardDescription>
                        </CardHeader>
                      </Card>
                    </a>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom identity: Name + Sub-quote + Glassmorphism shadcn CTAs */}
          <div className={styles.bottomIdentity}>
            <div className={styles.nameInlineRow}>
              <h1 className={styles.nameHeading}>
                {nameToUse}
                <span className={styles.nameAccent}>.</span>
              </h1>
              {isAdmin && (
                <button
                  onClick={openFormModal}
                  style={{ background: 'var(--border-subtle)', border: '1px solid var(--border-strong)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '13px', padding: '6px 14px', borderRadius: '6px', fontFamily: 'var(--font-sans)', fontWeight: '600' }}
                >
                  ✏️ Edit Profile
                </button>
              )}
            </div>

            <div className={styles.roleContainerCentered}>
              <div className={styles.roleLine} />
              <span className={styles.roleText}>
                {role}
                <span className={styles.cursorBlink}>_</span>
              </span>
            </div>

            <div className={styles.ctaGroupCentered}>
              <Button
                type="button"
                variant="glass"
                size="default"
                onClick={(e) => scrollToSection(e, 'projects')}
              >
                View Projects
              </Button>
              <Button
                type="button"
                variant="glass"
                size="default"
                onClick={handleDownloadCV}
                disabled={downloading}
              >
                {downloading ? 'Preparing CV...' : 'Download CV'}
                <Download size={15} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Editor Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '24px' }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', maxWidth: '520px', width: '100%', padding: '28px', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>
            <h3 style={{ fontSize: '20px', margin: '0 0 20px', color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', fontWeight: '700', letterSpacing: '-0.01em' }}>
              Edit Profile Information
            </h3>
            <form onSubmit={handleModalSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '70vh', overflowY: 'auto', paddingRight: '8px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Full Name</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Job Titles (Comma-separated)</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formTitles}
                      onChange={e => setFormTitles(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Hero Introduction</label>
                  <input
                    type="text"
                    required
                    style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                    value={formIntro}
                    onChange={e => setFormIntro(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Biography (About Section)</label>
                  <textarea
                    required
                    rows={4}
                    style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', resize: 'none' }}
                    value={formBio}
                    onChange={e => setFormBio(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Email</label>
                    <input
                      type="email"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Phone</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formPhone}
                      onChange={e => setFormPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Location</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formLocation}
                      onChange={e => setFormLocation(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Resume PDF Link</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formResumeUrl}
                      onChange={e => setFormResumeUrl(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>GitHub Link</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formGithub}
                      onChange={e => setFormGithub(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>LinkedIn Link</label>
                    <input
                      type="text"
                      required
                      style={{ padding: '10px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                      value={formLinkedin}
                      onChange={e => setFormLinkedin(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{ padding: '8px 16px', background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', background: 'var(--btn-primary-bg)', border: '1px solid var(--border-strong)', color: 'var(--btn-primary-text)', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
