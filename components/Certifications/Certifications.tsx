"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { optimizeCloudinaryUrl } from "@/lib/imageOptimize";
import {
  Building2,
  Calendar,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import styles from "./Certifications.module.css";
import ClotheslineStage, {
  type StepTransitionState,
  type SlidingCardEntry,
} from "./ClotheslineStage";

export interface CertificationItem {
  _id?: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  imageUrl?: string;
  description?: string;
  skills?: string[];
  displayOrder?: number;
}

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTH_ABBR_MAP: Record<string, string> = {
  jan: "January",
  january: "January",
  feb: "February",
  february: "February",
  mar: "March",
  march: "March",
  apr: "April",
  april: "April",
  may: "May",
  jun: "June",
  june: "June",
  jul: "July",
  july: "July",
  aug: "August",
  august: "August",
  sep: "September",
  sept: "September",
  september: "September",
  oct: "October",
  october: "October",
  nov: "November",
  november: "November",
  dec: "December",
  december: "December",
};

function parseIssueDate(raw?: string): { month: string; year: string } {
  const cleaned = (raw || "").trim();
  if (!cleaned) return { month: "", year: "" };
  const yearMatch = cleaned.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? yearMatch[0] : "";
  const tokens = cleaned
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  let month = "";
  for (const token of tokens) {
    const mapped = MONTH_ABBR_MAP[token.toLowerCase()];
    if (mapped) {
      month = mapped;
      break;
    }
  }
  return { month, year: year || (!month ? cleaned : "") };
}

function formatIssueDate(month: string, year: string): string {
  const m = month.trim();
  const y = year.trim();
  if (m && y) return `${m} ${y}`;
  return m || y;
}

export const DEFAULT_CERTIFICATIONS: CertificationItem[] = [
  {
    _id: "seed-cert-1",
    title: "Certificate Course in Web Development",
    issuer: "CODL, University of Moratuwa",
    issueDate: "2024",
    description:
      "Comprehensive training in modern full-stack web design, responsive UI engineering, and server-side fundamentals.",
    displayOrder: 1,
  },
  {
    _id: "seed-cert-2",
    title: "Certificate Course in Computer Application Assistant",
    issuer: "YES Computer Institute",
    issueDate: "2023",
    description:
      "Hands-on certification covering office automation, productivity workflows, and core computing operations.",
    displayOrder: 2,
  },
  {
    _id: "seed-cert-3",
    title: "Web Design for Beginners",
    issuer: "Sololearn",
    issueDate: "2023",
    description:
      "Foundational web development certificate focused on semantic markup, CSS layout systems, and interactive interfaces.",
    displayOrder: 3,
  },
];

function useWindowSize() {
  const [windowSize, setWindowSize] = useState(2);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 640px)");
    const update = () => {
      setWindowSize(mobileQuery.matches ? 1 : 2);
    };
    update();
    mobileQuery.addEventListener("change", update);
    return () => mobileQuery.removeEventListener("change", update);
  }, []);

  return windowSize;
}

function InlineCertAccordion({
  isExpanded,
  shouldLoad,
  imageUrl,
  title,
  onOpenPreview,
}: {
  isExpanded: boolean;
  shouldLoad: boolean;
  imageUrl: string;
  title: string;
  onOpenPreview: () => void;
}) {
  const revealRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const prevExpandedRef = useRef<boolean>(isExpanded);

  useLayoutEffect(() => {
    const reveal = revealRef.current;
    const inner = innerRef.current;
    if (!reveal || !inner) return;

    const wasExpanded = prevExpandedRef.current;
    prevExpandedRef.current = isExpanded;

    // Initial mount (e.g. already-open card entering during slide):
    // render completely static with zero re-animation.
    if (wasExpanded === isExpanded) {
      reveal.style.transition = "none";
      inner.style.transition = "none";
      if (isExpanded) {
        const h = inner.scrollHeight;
        reveal.style.height = h > 0 ? `${h}px` : "auto";
        reveal.style.opacity = "1";
        reveal.style.marginTop = "12px";
        inner.style.transform = "translateY(0) scale(1)";
      } else {
        reveal.style.height = "0px";
        reveal.style.opacity = "0";
        reveal.style.marginTop = "0px";
        inner.style.transform = "translateY(-8px) scale(0.985)";
      }
      return;
    }

    // Explicit user click on + or X: run smooth single-motion transition.
    const fullH = inner.scrollHeight;
    if (isExpanded) {
      reveal.style.transition = "none";
      inner.style.transition = "none";
      reveal.style.height = "0px";
      reveal.style.opacity = "0";
      reveal.style.marginTop = "0px";
      inner.style.transform = "translateY(-8px) scale(0.985)";
      void reveal.offsetHeight;

      reveal.style.transition = "";
      inner.style.transition = "";
      reveal.style.height = `${fullH}px`;
      reveal.style.opacity = "1";
      reveal.style.marginTop = "12px";
      inner.style.transform = "translateY(0) scale(1)";
    } else {
      reveal.style.transition = "none";
      reveal.style.height = `${reveal.offsetHeight || fullH}px`;
      void reveal.offsetHeight;

      reveal.style.transition = "";
      inner.style.transition = "";
      reveal.style.height = "0px";
      reveal.style.opacity = "0";
      reveal.style.marginTop = "0px";
      inner.style.transform = "translateY(-8px) scale(0.985)";
    }
  }, [isExpanded]);

  useEffect(() => {
    const inner = innerRef.current;
    const reveal = revealRef.current;
    if (!inner || !reveal || !isExpanded) return;
    const ro = new ResizeObserver(() => {
      if (prevExpandedRef.current && inner.scrollHeight > 0) {
        reveal.style.height = `${inner.scrollHeight}px`;
      }
    });
    ro.observe(inner);
    return () => ro.disconnect();
  }, [isExpanded]);

  return (
    <div
      ref={revealRef}
      data-inline-cert-reveal="true"
      className={`${styles.inlineCertReveal} ${
        isExpanded ? styles.inlineCertRevealOpen : ""
      }`}
      aria-hidden={!isExpanded}
    >
      <div
        ref={innerRef}
        data-inline-cert-inner="true"
        className={styles.inlineCertInner}
      >
        <button
          type="button"
          className={styles.inlineCertFrameBtn}
          onClick={onOpenPreview}
          tabIndex={isExpanded ? 0 : -1}
          aria-label={`Open full preview for ${title}`}
          title="Click to preview full certificate"
        >
          {shouldLoad && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={optimizeCloudinaryUrl(imageUrl, 828)}
              alt={title}
              className={styles.certThumb}
              loading="eager"
              decoding="async"
            />
          )}
        </button>
      </div>
    </div>
  );
}

export default function Certifications({
  isAdmin = false,
  initialCertifications,
}: {
  isAdmin?: boolean;
  initialCertifications?: CertificationItem[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const uid = useId().replace(/:/g, "");
  const windowSize = useWindowSize();
  const [startIndex, setStartIndex] = useState(0);
  const [transition, setTransition] = useState<StepTransitionState | null>(null);
  const transitionNonceRef = useRef(0);
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    initialCertifications && initialCertifications.length > 0
      ? initialCertifications
      : DEFAULT_CERTIFICATIONS
  );

  // Inline expanded certificate keys (per card) + full preview modal
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [layoutVersion, setLayoutVersion] = useState(0);
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);
  const [nearViewport, setNearViewport] = useState(isAdmin);

  // Defer certificate image fetches until the visitor scrolls near this section (or expands a card)
  useEffect(() => {
    if (nearViewport) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [nearViewport]);

  // Admin modal state
  const [showModal, setShowModal] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formIssuer, setFormIssuer] = useState("");
  const [formIssueMonth, setFormIssueMonth] = useState("");
  const [formIssueYear, setFormIssueYear] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDisplayOrder, setFormDisplayOrder] = useState("0");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backdropMouseDownRef = useRef(false);

  const loadCertifications = async () => {
    try {
      const res = await fetch("/api/certifications", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as CertificationItem[];
        if (Array.isArray(data)) {
          setCertifications(data);
        }
      }
    } catch (error) {
      console.error("Failed to load certifications:", error);
    }
  };

  useEffect(() => {
    if (!isAdmin && initialCertifications && initialCertifications.length > 0) {
      return;
    }
    let active = true;
    fetch("/api/certifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setCertifications(data as CertificationItem[]);
        }
      })
      .catch((error) => {
        console.error("Failed to load certifications:", error);
      });
    return () => {
      active = false;
    };
  }, [isAdmin, initialCertifications]);

  useEffect(() => {
    if (!showModal && !previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowModal(false);
        setPreviewCert(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal, previewCert]);

  const toggleExpanded = useCallback((entryKey: string) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [entryKey]: !prev[entryKey],
    }));
    setLayoutVersion((v) => v + 1);
  }, []);

  const openCreateModal = () => {
    setEditingCert(null);
    setFormError("");
    setFormTitle("");
    setFormIssuer("");
    setFormIssueMonth("");
    setFormIssueYear("");
    setFormImageUrl("");
    setFormDescription("");
    setFormDisplayOrder(String(certifications.length + 1));
    setShowModal(true);
  };

  const openEditModal = (cert: CertificationItem) => {
    setEditingCert(cert);
    setFormError("");
    setFormTitle(cert.title || "");
    setFormIssuer(cert.issuer || "");
    const parsed = parseIssueDate(cert.issueDate);
    setFormIssueMonth(parsed.month);
    setFormIssueYear(parsed.year);
    setFormImageUrl(cert.imageUrl || "");
    setFormDescription(cert.description || "");
    setFormDisplayOrder(String(cert.displayOrder ?? 0));
    setShowModal(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError("Image must be under 2 MB for fast database loading.");
      return;
    }
    setFormError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formIssuer.trim()) {
      setFormError("Topic and Institute are required.");
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      title: formTitle.trim(),
      issuer: formIssuer.trim(),
      issueDate: formatIssueDate(formIssueMonth, formIssueYear),
      expiryDate: "",
      credentialId: "",
      credentialUrl: "",
      imageUrl: formImageUrl.trim(),
      description: formDescription.trim(),
      skills: [],
      displayOrder: Number(formDisplayOrder) || 0,
    };

    try {
      const isUpdate = Boolean(
        editingCert?._id && !editingCert._id.startsWith("seed-")
      );
      const url = isUpdate
        ? `/api/certifications/${editingCert!._id}`
        : "/api/certifications";
      const res = await fetch(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.error || "Failed to save certification.");
        return;
      }

      setShowModal(false);
      await loadCertifications();
    } catch {
      setFormError("Network error while saving certification.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cert: CertificationItem) => {
    if (!cert._id || cert._id.startsWith("seed-")) return;
    if (!window.confirm(`Delete certification "${cert.title}"?`)) return;

    try {
      const res = await fetch(`/api/certifications/${cert._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadCertifications();
      } else {
        alert("Failed to delete certification.");
      }
    } catch {
      alert("Network error while deleting certification.");
    }
  };

  const totalCerts = certifications.length;
  const visibleCount = Math.min(windowSize, totalCerts);
  const canStep = totalCerts > visibleCount;
  const safeStart =
    totalCerts > 0 ? ((startIndex % totalCerts) + totalCerts) % totalCerts : 0;

  const buildEntryForIndex = useCallback(
    (certIdx: number, forceCollapsed = false): SlidingCardEntry => {
      const cert = certifications[certIdx];
      const entryKey = cert._id || `${cert.title}-${certIdx}`;
      const hasImage = Boolean(cert.imageUrl?.trim());
      const isExpanded = !forceCollapsed && hasImage && Boolean(expandedKeys[entryKey]);

      return {
        key: entryKey,
        node: (
          <article
            className={styles.card}
            data-cert-expanded={isExpanded ? "true" : "false"}
          >
            <div className={styles.cardTop}>
              <div className={styles.cardMetaRow}>
                <span className={styles.indexTag}>
                  {String(certIdx + 1).padStart(2, "0")}
                </span>
                {isAdmin && (
                  <div className={styles.adminCardActions}>
                    <button
                      type="button"
                      className={styles.adminIconBtn}
                      onClick={() => openEditModal(cert)}
                      aria-label={`Edit ${cert.title}`}
                      title="Edit certification"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.adminIconBtn} ${styles.adminDeleteBtn}`}
                      onClick={() => handleDelete(cert)}
                      aria-label={`Delete ${cert.title}`}
                      title="Delete certification"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>

              <h3 className={styles.cardTitle}>{cert.title}</h3>

              <div className={styles.issuerRow}>
                <Building2 size={14} aria-hidden="true" />
                <span>{cert.issuer}</span>
              </div>

              {cert.description && (
                <p className={styles.description}>{cert.description}</p>
              )}

              {cert.issueDate && (
                <div className={styles.dateBelow}>
                  <Calendar size={13} aria-hidden="true" />
                  <span>{cert.issueDate}</span>
                </div>
              )}
            </div>

            {hasImage && (
              <div>
                <div className={styles.expandToggleWrap}>
                  <button
                    type="button"
                    className={`${styles.expandToggleBtn} ${
                      isExpanded ? styles.expandToggleBtnOpen : ""
                    }`}
                    onClick={() => toggleExpanded(entryKey)}
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Close certificate for ${cert.title}`
                        : `View certificate for ${cert.title}`
                    }
                    title={isExpanded ? "Close certificate" : "View certificate"}
                  >
                    <Plus size={18} strokeWidth={1.9} className={styles.expandToggleIcon} />
                  </button>
                </div>

                <InlineCertAccordion
                  isExpanded={isExpanded}
                  shouldLoad={nearViewport || isExpanded}
                  imageUrl={cert.imageUrl!}
                  title={cert.title}
                  onOpenPreview={() => setPreviewCert(cert)}
                />
              </div>
            )}
          </article>
        ),
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [certifications, isAdmin, expandedKeys, toggleExpanded, nearViewport]
  );

  const activeEntries: SlidingCardEntry[] = Array.from(
    { length: visibleCount },
    (_, offset) => buildEntryForIndex((safeStart + offset) % totalCerts)
  );

  const peekEntry: SlidingCardEntry | null =
    canStep && visibleCount === 2
      ? buildEntryForIndex((safeStart + 2) % totalCerts, true)
      : null;

  const stepByOne = useCallback(
    (dir: 1 | -1) => {
      if (!canStep) return;
      const nextStart = (safeStart + dir + totalCerts) % totalCerts;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      setLayoutVersion((v) => v + 1);

      if (reducedMotion) {
        setTransition(null);
        setStartIndex(nextStart);
        return;
      }

      transitionNonceRef.current += 1;

      if (visibleCount === 2) {
        if (dir === 1) {
          const exitingIdx = safeStart;
          const shiftingIdx = (safeStart + 1) % totalCerts;
          const enteringIdx = (safeStart + 2) % totalCerts;
          const incomingPeekIdx = (nextStart + 2) % totalCerts;
          setStartIndex(nextStart);
          setTransition({
            exiting: { entry: buildEntryForIndex(exitingIdx), fromSlot: 0 },
            shifting: {
              entry: buildEntryForIndex(shiftingIdx),
              fromSlot: 1,
              toSlot: 0,
            },
            entering: { entry: buildEntryForIndex(enteringIdx), toSlot: 1 },
            incomingPeek: buildEntryForIndex(incomingPeekIdx, true),
            direction: 1,
            nonce: transitionNonceRef.current,
          });
        } else {
          const exitingIdx = (safeStart + 1) % totalCerts;
          const shiftingIdx = safeStart;
          const enteringIdx = nextStart;
          setStartIndex(nextStart);
          setTransition({
            exiting: { entry: buildEntryForIndex(exitingIdx), fromSlot: 1 },
            shifting: {
              entry: buildEntryForIndex(shiftingIdx),
              fromSlot: 0,
              toSlot: 1,
            },
            entering: { entry: buildEntryForIndex(enteringIdx), toSlot: 0 },
            incomingPeek: null,
            direction: -1,
            nonce: transitionNonceRef.current,
          });
        }
      } else {
        setStartIndex(nextStart);
        setTransition({
          exiting: { entry: buildEntryForIndex(safeStart), fromSlot: 0 },
          shifting: null,
          entering: { entry: buildEntryForIndex(nextStart), toSlot: 0 },
          incomingPeek: null,
          direction: dir,
          nonce: transitionNonceRef.current,
        });
      }
    },
    [canStep, safeStart, totalCerts, visibleCount, buildEntryForIndex]
  );

  const handlePrev = useCallback(() => stepByOne(-1), [stepByOne]);
  const handleNext = useCallback(() => stepByOne(1), [stepByOne]);

  // Keyboard Left/Right arrow navigation when section is visible in viewport
  useEffect(() => {
    if (!canStep || showModal || previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
      if (!inView) return;
      e.preventDefault();
      if (e.key === "ArrowRight") {
        handleNext();
      } else {
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canStep, showModal, previewCert, handleNext, handlePrev]);

  const handleTransitionComplete = useCallback(() => {
    setTransition(null);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="certifications"
      className={styles.certificationsSection}
      data-admin={isAdmin ? "true" : undefined}
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.sectionLabel}>{"// verified.credentials"}</p>
            <h2 className={styles.heading}>Certifications</h2>
            <p className={styles.subtitle}>
              Verified credentials, specialized courses, and technical qualifications.
            </p>
          </div>
          {isAdmin && (
            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.addBtn}
                onClick={openCreateModal}
              >
                <Plus size={14} />
                <span>Add Certification</span>
              </button>
            </div>
          )}
        </div>

        {certifications.length === 0 ? (
          <div className={styles.emptyState}>No certifications listed yet.</div>
        ) : (
          <ClotheslineStage
            items={activeEntries}
            peekEntry={peekEntry}
            transition={transition}
            onTransitionComplete={handleTransitionComplete}
            canStep={canStep}
            isAdmin={isAdmin}
            uidPrefix={uid}
            layoutVersion={layoutVersion}
            onSwipeNext={handleNext}
            onSwipePrev={handlePrev}
          />
        )}
      </div>

      {/* Full Certificate Preview Window (when clicking the revealed certificate image) */}
      {typeof document !== "undefined" &&
        previewCert?.imageUrl &&
        createPortal(
          <div
            className={styles.previewOverlay}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={previewCert.title}
            onClick={() => setPreviewCert(null)}
          >
            <div
              className={styles.previewDialog}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.previewHeader}>
                <h3 className={styles.previewTitle}>{previewCert.title}</h3>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                >
                  <X size={16} />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewCert.imageUrl}
                alt={previewCert.title}
                className={styles.previewImage}
              />
              <div className={styles.previewMeta}>
                <div className={styles.previewMetaSub}>
                  <span className={styles.previewMetaItem}>
                    <Building2 size={13} aria-hidden="true" />
                    <span>{previewCert.issuer}</span>
                  </span>
                  {previewCert.issueDate && (
                    <span className={styles.previewMetaItem}>
                      <Calendar size={13} aria-hidden="true" />
                      <span>{previewCert.issueDate}</span>
                    </span>
                  )}
                </div>
                {previewCert.description && (
                  <p className={styles.previewDescription}>
                    {previewCert.description}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Admin Create / Edit Modal (portaled above navbar, drag-safe backdrop close) */}
      {typeof document !== "undefined" &&
        isAdmin &&
        showModal &&
        createPortal(
          <div
            className={styles.previewOverlay}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={editingCert ? "Edit Certification" : "Add Certification"}
            onMouseDown={(e) => {
              backdropMouseDownRef.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (backdropMouseDownRef.current && e.target === e.currentTarget) {
                setShowModal(false);
              }
              backdropMouseDownRef.current = false;
            }}
          >
            <div
              className={styles.modalDialog}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.previewHeader}>
                <h3 className={styles.previewTitle}>
                  {editingCert ? "Edit Certification" : "Add Certification"}
                </h3>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setShowModal(false)}
                  aria-label="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Topic / Title *</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g., Certificate Course in Web Development"
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Institute *</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formIssuer}
                    onChange={(e) => setFormIssuer(e.target.value)}
                    placeholder="e.g., CODL, University of Moratuwa"
                    required
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Month</label>
                    <select
                      className={styles.input}
                      value={formIssueMonth}
                      onChange={(e) => setFormIssueMonth(e.target.value)}
                    >
                      <option value="">Select month (Optional)</option>
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Year</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={formIssueYear}
                      onChange={(e) => setFormIssueYear(e.target.value)}
                      placeholder="e.g., 2024"
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Display Order</label>
                  <input
                    type="number"
                    className={styles.input}
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Simple Description</label>
                  <textarea
                    className={styles.textarea}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Brief summary of what this certification covers..."
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>
                    Certificate Image (Optional — enables + preview on card)
                  </label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Paste Cloudinary/image URL or upload below"
                  />
                  <div className={styles.uploadRow}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: "none" }}
                      onChange={handleImageFileChange}
                    />
                    <button
                      type="button"
                      className={styles.uploadBtn}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>Upload Image (Saved in DB)</span>
                    </button>
                    {formImageUrl && (
                      <button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={() => setFormImageUrl("")}
                      >
                        Clear Image
                      </button>
                    )}
                  </div>
                  {formImageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={formImageUrl}
                      alt="Certificate preview"
                      className={styles.modalThumbPreview}
                    />
                  )}
                </div>

                {formError && <p className={styles.formError}>{formError}</p>}

                <div className={styles.modalFooter}>
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.saveBtn}
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingCert
                        ? "Save Changes"
                        : "Create Certification"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
