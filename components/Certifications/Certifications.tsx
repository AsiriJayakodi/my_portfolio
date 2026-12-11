"use client";

import { useEffect, useRef, useState } from "react";
import { Award, Building2, ExternalLink, Eye, ShieldCheck, X } from "lucide-react";
import styles from "./Certifications.module.css";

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

export const DEFAULT_CERTIFICATIONS: CertificationItem[] = [
  {
    _id: "seed-cert-1",
    title: "Certificate Course in Web Development",
    issuer: "CODL, University of Moratuwa",
    issueDate: "2024",
    description:
      "Comprehensive training in modern full-stack web design, responsive UI engineering, and server-side fundamentals.",
    skills: ["HTML5", "CSS3", "JavaScript", "Web Engineering"],
    displayOrder: 1,
  },
  {
    _id: "seed-cert-2",
    title: "Certificate Course in Computer Application Assistant",
    issuer: "YES Computer Institute",
    issueDate: "2023",
    description:
      "Hands-on certification covering office automation, productivity workflows, and core computing operations.",
    skills: ["IT Fundamentals", "Productivity Systems"],
    displayOrder: 2,
  },
  {
    _id: "seed-cert-3",
    title: "Web Design for Beginners",
    issuer: "Sololearn",
    issueDate: "2023",
    description:
      "Foundational web development certificate focused on semantic markup, CSS layout systems, and interactive interfaces.",
    skills: ["HTML", "CSS", "UI Design"],
    displayOrder: 3,
  },
];

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export default function Certifications({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  const { ref, visible } = useInView(0.1);
  const [certifications] = useState<CertificationItem[]>(DEFAULT_CERTIFICATIONS);
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);

  useEffect(() => {
    if (!previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewCert]);

  return (
    <section
      id="certifications"
      ref={ref}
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
          <div className={styles.countBadge}>
            {String(certifications.length).padStart(2, "0")} Credentials
          </div>
        </div>

        {certifications.length === 0 ? (
          <div className={styles.emptyState}>No certifications listed yet.</div>
        ) : (
          <div className={styles.grid}>
            {certifications.map((cert, idx) => (
              <article
                key={cert._id || `${cert.title}-${idx}`}
                className={`${styles.card} ${visible ? styles.cardVisible : ""}`}
                style={{ transitionDelay: `${Math.min(idx * 90, 360)}ms` }}
              >
                <div className={styles.cardTop}>
                  <div className={styles.cardMetaRow}>
                    <div className={styles.iconWrap} aria-hidden="true">
                      <Award size={18} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {cert.issueDate && (
                        <span className={styles.datePill}>
                          {cert.issueDate}
                          {cert.expiryDate ? ` — ${cert.expiryDate}` : ""}
                        </span>
                      )}
                      <span className={styles.indexTag}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {cert.imageUrl && (
                    <button
                      type="button"
                      className={styles.certThumbWrap}
                      onClick={() => setPreviewCert(cert)}
                      aria-label={`Preview certificate for ${cert.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cert.imageUrl}
                        alt={cert.title}
                        className={styles.certThumb}
                        loading="lazy"
                      />
                    </button>
                  )}

                  <h3 className={styles.cardTitle}>{cert.title}</h3>

                  <div className={styles.issuerRow}>
                    <Building2 size={14} aria-hidden="true" />
                    <span>{cert.issuer}</span>
                  </div>

                  {cert.description && (
                    <p className={styles.description}>{cert.description}</p>
                  )}

                  {cert.credentialId && (
                    <div className={styles.credentialId}>
                      ID: {cert.credentialId}
                    </div>
                  )}

                  {cert.skills && cert.skills.length > 0 && (
                    <div className={styles.skillsRow}>
                      {cert.skills.map((skill) => (
                        <span key={skill} className={styles.skillChip}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className={styles.cardFooter}>
                  <span className={styles.verifiedNote}>
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>Verified</span>
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {cert.imageUrl && (
                      <button
                        type="button"
                        className={styles.verifyLink}
                        onClick={() => setPreviewCert(cert)}
                      >
                        <Eye size={13} />
                        <span>Preview</span>
                      </button>
                    )}
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.verifyLink}
                      >
                        <span>Verify</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {previewCert?.imageUrl && (
        <div
          className={styles.previewOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={previewCert.title}
          onClick={() => setPreviewCert(null)}
        >
          <div
            className={styles.previewDialog}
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
          </div>
        </div>
      )}
    </section>
  );
}
