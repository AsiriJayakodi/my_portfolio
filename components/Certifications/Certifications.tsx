"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Award,
  Building2,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import styles from "./Certifications.module.css";

function CardHangingStrings({ idSuffix }: { idSuffix: string }) {
  const outerGradId = `cert-eyelet-outer-${idSuffix}`;
  const innerGradId = `cert-eyelet-inner-${idSuffix}`;

  return (
    <svg
      className={styles.hangingHardwareSvg}
      viewBox="0 0 72 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={outerGradId} x1="28" y1="49" x2="44" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f2f3f7" />
          <stop offset="30%" stopColor="#a7aab5" />
          <stop offset="68%" stopColor="#484b54" />
          <stop offset="100%" stopColor="#cccfd8" />
        </linearGradient>
        <linearGradient id={innerGradId} x1="42" y1="64" x2="30" y2="51" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d8dae2" />
          <stop offset="50%" stopColor="#3c3f47" />
          <stop offset="100%" stopColor="#18191e" />
        </linearGradient>
      </defs>

      {/* Subtle shadow behind metallic eyelet */}
      <circle cx="36.8" cy="59.4" r="8.2" fill="rgba(0, 0, 0, 0.38)" />

      {/* Circular metallic eyelet near top edge of the card (y = 44 is card top edge) */}
      <circle
        cx="36"
        cy="58"
        r="7.9"
        fill={`url(#${outerGradId})`}
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="0.6"
      />
      <circle cx="36" cy="58" r="5.3" fill={`url(#${innerGradId})`} />
      <circle cx="36" cy="58" r="3.7" fill="var(--card-hole-bg)" />

      {/* Crisp metallic specular highlight on upper-left rim */}
      <path
        d="M 30.3 55.0 A 6.4 6.4 0 0 1 38.4 51.7"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="1.05"
        strokeLinecap="round"
      />

      {/* Soft string shadows */}
      <path
        d="M 34.4 57.5 C 32.3 52.4, 31.8 47.6, 33.4 42.8 C 35.4 34.6, 41.8 22.4, 41.2 3.2"
        stroke="var(--card-string-shadow)"
        strokeWidth="3.2"
        strokeLinecap="round"
        transform="translate(1.6, 1.8)"
      />
      <path
        d="M 37.3 57.5 C 36.2 52.2, 36.0 47.6, 37.3 42.8 C 39.8 34.8, 48.6 27.2, 52.2 12.6"
        stroke="var(--card-string-shadow)"
        strokeWidth="3.1"
        strokeLinecap="round"
        transform="translate(1.6, 1.8)"
      />

      {/* Left taller slightly curved hanging string */}
      <path
        d="M 34.4 57.2 C 32.3 52.1, 31.8 47.3, 33.4 42.5 C 35.4 34.3, 41.8 22.1, 41.2 2.8"
        stroke="var(--card-string-base)"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M 34.4 57.2 C 32.3 52.1, 31.8 47.3, 33.4 42.5 C 35.4 34.3, 41.8 22.1, 41.2 2.8"
        stroke="var(--card-string-highlight)"
        strokeWidth="1.2"
        strokeDasharray="2.2 2.5"
        strokeLinecap="round"
      />

      {/* Right shorter slightly curved hanging string */}
      <path
        d="M 37.3 57.2 C 36.2 51.9, 36.0 47.3, 37.3 42.5 C 39.8 34.5, 48.6 26.9, 52.2 12.2"
        stroke="var(--card-string-base)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 37.3 57.2 C 36.2 51.9, 36.0 47.3, 37.3 42.5 C 39.8 34.5, 48.6 26.9, 52.2 12.2"
        stroke="var(--card-string-highlight)"
        strokeWidth="1.2"
        strokeDasharray="2.2 2.5"
        strokeLinecap="round"
      />

      {/* Small horizontal hitch knot at the top edge of the card (y = 44) */}
      <path
        d="M 29.2 44.2 Q 35.0 41.6 41.0 44.6"
        stroke="var(--card-string-shadow)"
        strokeWidth="3.2"
        strokeLinecap="round"
        transform="translate(0.6, 1.3)"
      />
      <path
        d="M 29.2 43.8 Q 35.0 41.2 41.0 44.2"
        stroke="var(--card-string-base)"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M 30.0 43.6 Q 35.0 41.4 40.2 44.0"
        stroke="var(--card-string-highlight)"
        strokeWidth="1.1"
        strokeDasharray="2.0 2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
  const uid = useId().replace(/:/g, "");
  const { ref, visible } = useInView(0.1);
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    DEFAULT_CERTIFICATIONS
  );
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);

  // Admin modal state
  const [showModal, setShowModal] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formIssuer, setFormIssuer] = useState("");
  const [formIssueDate, setFormIssueDate] = useState("");
  const [formExpiryDate, setFormExpiryDate] = useState("");
  const [formCredentialId, setFormCredentialId] = useState("");
  const [formCredentialUrl, setFormCredentialUrl] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSkills, setFormSkills] = useState("");
  const [formDisplayOrder, setFormDisplayOrder] = useState("0");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadCertifications = async () => {
    try {
      const res = await fetch("/api/certifications");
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
  }, []);

  useEffect(() => {
    if (!previewCert && !showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewCert(null);
        setShowModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewCert, showModal]);

  const openCreateModal = () => {
    setEditingCert(null);
    setFormError("");
    setFormTitle("");
    setFormIssuer("");
    setFormIssueDate("");
    setFormExpiryDate("");
    setFormCredentialId("");
    setFormCredentialUrl("");
    setFormImageUrl("");
    setFormDescription("");
    setFormSkills("");
    setFormDisplayOrder(String(certifications.length + 1));
    setShowModal(true);
  };

  const openEditModal = (cert: CertificationItem) => {
    setEditingCert(cert);
    setFormError("");
    setFormTitle(cert.title || "");
    setFormIssuer(cert.issuer || "");
    setFormIssueDate(cert.issueDate || "");
    setFormExpiryDate(cert.expiryDate || "");
    setFormCredentialId(cert.credentialId || "");
    setFormCredentialUrl(cert.credentialUrl || "");
    setFormImageUrl(cert.imageUrl || "");
    setFormDescription(cert.description || "");
    setFormSkills((cert.skills || []).join(", "));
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
      setFormError("Title and Issuing Organization are required.");
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      title: formTitle.trim(),
      issuer: formIssuer.trim(),
      issueDate: formIssueDate.trim(),
      expiryDate: formExpiryDate.trim(),
      credentialId: formCredentialId.trim(),
      credentialUrl: formCredentialUrl.trim(),
      imageUrl: formImageUrl.trim(),
      description: formDescription.trim(),
      skills: formSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      displayOrder: Number(formDisplayOrder) || 0,
    };

    try {
      const isUpdate = Boolean(editingCert?._id && !editingCert._id.startsWith("seed-"));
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
          <div className={styles.headerActions}>
            <div className={styles.countBadge}>
              {String(certifications.length).padStart(2, "0")} Credentials
            </div>
            {isAdmin && (
              <button
                type="button"
                className={styles.addBtn}
                onClick={openCreateModal}
              >
                <Plus size={14} />
                <span>Add Certification</span>
              </button>
            )}
          </div>
        </div>

        {certifications.length === 0 ? (
          <div className={styles.emptyState}>No certifications listed yet.</div>
        ) : (
          <div className={styles.grid}>
            {certifications.map((cert, idx) => (
              <div
                key={cert._id || `${cert.title}-${idx}`}
                className={`${styles.hangingCardWrap} ${visible || isAdmin ? styles.hangingCardVisible : ""}`}
                style={{ transitionDelay: `${Math.min(idx * 90, 360)}ms` }}
              >
                <div
                  className={`${styles.hangingCardAssembly} ${visible ? styles.hangingCardSwinging : ""}`}
                  style={visible && idx > 0 ? { animationDelay: `${Math.min(idx * 120, 360)}ms` } : undefined}
                >
                  <CardHangingStrings idSuffix={`${uid}-${idx}`} />
                  <article className={styles.card}>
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Image Lightbox */}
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

      {/* Admin Create / Edit Modal */}
      {isAdmin && showModal && (
        <div
          className={styles.previewOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={editingCert ? "Edit Certification" : "Add Certification"}
          onClick={() => setShowModal(false)}
        >
          <div
            className={styles.modalDialog}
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
                <label className={styles.fieldLabel}>Title *</label>
                <input
                  type="text"
                  className={styles.input}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., AWS Certified Cloud Practitioner"
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Issuing Organization *</label>
                <input
                  type="text"
                  className={styles.input}
                  value={formIssuer}
                  onChange={(e) => setFormIssuer(e.target.value)}
                  placeholder="e.g., Amazon Web Services (AWS)"
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Issue Date</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formIssueDate}
                    onChange={(e) => setFormIssueDate(e.target.value)}
                    placeholder="e.g., 2025 or Mar 2025"
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Expiry Date (Optional)</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                    placeholder="e.g., 2028 or leave empty"
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Credential ID</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={formCredentialId}
                    onChange={(e) => setFormCredentialId(e.target.value)}
                    placeholder="Optional credential ID"
                  />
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
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Credential Verification URL</label>
                <input
                  type="url"
                  className={styles.input}
                  value={formCredentialUrl}
                  onChange={(e) => setFormCredentialUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Certificate Image (URL or Upload to DB)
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
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Skills / Tags (comma-separated)
                </label>
                <input
                  type="text"
                  className={styles.input}
                  value={formSkills}
                  onChange={(e) => setFormSkills(e.target.value)}
                  placeholder="React, Next.js, AWS, TypeScript"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Description</label>
                <textarea
                  className={styles.textarea}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief summary of what this certification covers..."
                />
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
        </div>
      )}
    </section>
  );
}
