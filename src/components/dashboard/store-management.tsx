"use client";

import {
  AlignJustify,
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Globe2,
  Grid2X2,
  type LucideIcon,
  Music2,
  Palette,
  Share2,
  Sparkles,
  Store,
  Type,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type FormEvent } from "react";
import { useDashboardAccount } from "@/components/dashboard/dashboard-shell";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { StoreImageUpload } from "@/components/dashboard/store-image-upload";
import { StorefrontLivePreview } from "@/components/dashboard/storefront-live-preview";
import {
  demoReservedStoreUsernames,
  type StorefrontDraft,
  type StorefrontImage,
  type StoreThemeId,
  type StoreTypography,
  type StoreProductLayout,
} from "@/data/storefront";

type DraftErrors = Partial<Record<keyof StorefrontDraft | "socialLinks", string>>;
type Notice = { kind: "success" | "info" | "error"; text: string };

const themes: { id: StoreThemeId; name: string; description: string }[] = [
  { id: "botanical", name: "Botanical", description: "Warm, natural, and calm" },
  { id: "editorial", name: "Editorial", description: "Refined with a magazine feel" },
  { id: "studio", name: "Studio", description: "Bright, minimal, and modern" },
];

const colors = [
  { name: "Forest", value: "#1f6f45" },
  { name: "Ocean", value: "#347b8b" },
  { name: "Terracotta", value: "#b86048" },
  { name: "Plum", value: "#785a88" },
  { name: "Ink", value: "#374151" },
];

const socialFields = [
  { key: "instagram" as const, label: "Instagram", placeholder: "https://instagram.com/yourname", Icon: Camera },
  { key: "tiktok" as const, label: "TikTok", placeholder: "https://tiktok.com/@yourname", Icon: Music2 },
  { key: "youtube" as const, label: "YouTube", placeholder: "https://youtube.com/@yourname", Icon: Video },
];

function savedImage(url: string | null, storagePath: string | null, label: string): StorefrontImage | null {
  return url && storagePath ? { dataUrl: url, fileName: label, storagePath } : null;
}

function validateDraft(draft: StorefrontDraft): DraftErrors {
  const errors: DraftErrors = {};
  const storeName = draft.storeName.trim();
  const username = draft.username.trim().toLowerCase();
  const description = draft.description.trim();

  if (!storeName) errors.storeName = "Enter a name for your store.";
  else if (storeName.length > 60) errors.storeName = "Store names must be 60 characters or fewer.";

  if (username.length < 3 || username.length > 30 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(username)) {
    errors.username = "Use 3–30 lowercase letters or numbers, separated by single hyphens.";
  } else if (demoReservedStoreUsernames.some((reserved) => reserved === username)) {
    errors.username = "This username is reserved.";
  }

  if (!description) errors.description = "Add a short description for your storefront.";
  else if (description.length > 240) errors.description = "Descriptions must be 240 characters or fewer.";

  for (const value of Object.values(draft.socialLinks)) {
    if (!value.trim()) continue;
    try {
      const url = new URL(value.trim());
      if (!["https:", "http:"].includes(url.protocol)) throw new Error("Unsupported URL protocol");
    } catch {
      errors.socialLinks = "Enter a valid web address starting with https:// or http://.";
      break;
    }
  }

  return errors;
}

export function StoreManagement() {
  const account = useDashboardAccount();
  const router = useRouter();
  const [draft, setDraft] = useState<StorefrontDraft>(() => ({
    storeName: account.store.name,
    username: account.store.username,
    description: account.store.description,
    socialLinks: account.store.socialLinks,
    logoImage: savedImage(account.store.logoUrl, account.store.logoPath, "Store logo"),
    coverImage: savedImage(account.store.coverUrl, account.store.coverPath, "Cover image"),
    theme: account.store.theme,
    brandColor: account.store.brandColor,
    typography: account.store.typography,
    productLayout: account.store.productLayout,
  }));
  const [published, setPublished] = useState(account.store.isPublished);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);

  const publicUrl = `https://digitalstorefront.com/${draft.username.trim().toLowerCase() || "your-store"}`;

  function updateDraft<K extends keyof StorefrontDraft>(key: K, value: StorefrontDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  }

  function updateSocial(key: keyof StorefrontDraft["socialLinks"], value: string) {
    setDraft((current) => ({
      ...current,
      socialLinks: { ...current.socialLinks, [key]: value },
    }));
    setErrors((current) => ({ ...current, socialLinks: undefined }));
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedDraft = {
      ...draft,
      storeName: draft.storeName.trim(),
      username: draft.username.trim().toLowerCase(),
      description: draft.description.trim(),
      socialLinks: {
        instagram: draft.socialLinks.instagram.trim(),
        tiktok: draft.socialLinks.tiktok.trim(),
        youtube: draft.socialLinks.youtube.trim(),
      },
    };
    const nextErrors = validateDraft(normalizedDraft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setNotice({ kind: "error", text: "Review the highlighted fields before applying your changes." });
      return;
    }

    setSaving(true);
    setNotice(null);
    const uploadedPaths: string[] = [];
    try {
      const supabase = createSupabaseClient();
      const uploadImage = async (image: StorefrontImage | null, kind: "logo" | "cover") => {
        if (!image) return null;
        if (!image.file) return image.storagePath ?? null;

        const extensionByType: Record<string, string> = {
          "image/png": "png",
          "image/jpeg": "jpg",
          "image/webp": "webp",
        };
        const path = `${account.userId}/${kind}/${crypto.randomUUID()}.${extensionByType[image.file.type]}`;
        const { error } = await supabase.storage.from("store-assets").upload(path, image.file, {
          contentType: image.file.type,
          upsert: false,
        });
        if (error) throw new Error(`Could not upload the ${kind} image: ${error.message}`);
        uploadedPaths.push(path);
        return path;
      };

      const logoPath = await uploadImage(normalizedDraft.logoImage, "logo");
      const coverPath = await uploadImage(normalizedDraft.coverImage, "cover");
      const { data, error } = await supabase
        .from("stores")
        .update({
          store_name: normalizedDraft.storeName,
          username: normalizedDraft.username,
          description: normalizedDraft.description,
          logo_path: logoPath,
          cover_path: coverPath,
          social_links: normalizedDraft.socialLinks,
          theme: normalizedDraft.theme,
          brand_color: normalizedDraft.brandColor,
          typography: normalizedDraft.typography,
          product_layout: normalizedDraft.productLayout,
          is_published: published,
        })
        .eq("id", account.store.id)
        .eq("owner_id", account.userId)
        .select("id")
        .maybeSingle();

      if (error) {
        if (error.code === "23505") {
          throw new Error("That store username is already in use. Choose another one.");
        }
        throw new Error(`Could not save your store changes: ${error.message}`);
      }
      if (!data) throw new Error("Your store could not be found. Refresh the page and try again.");

      const logoUrl = logoPath
        ? supabase.storage.from("store-assets").getPublicUrl(logoPath).data.publicUrl
        : null;
      const coverUrl = coverPath
        ? supabase.storage.from("store-assets").getPublicUrl(coverPath).data.publicUrl
        : null;
      const savedDraft = {
        ...normalizedDraft,
        logoImage: savedImage(logoUrl, logoPath, "Store logo"),
        coverImage: savedImage(coverUrl, coverPath, "Cover image"),
      };
      setDraft(savedDraft);
      setNotice({ kind: "success", text: "Your store details and appearance have been saved." });

      const removedPaths = [
        account.store.logoPath && account.store.logoPath !== logoPath ? account.store.logoPath : null,
        account.store.coverPath && account.store.coverPath !== coverPath ? account.store.coverPath : null,
      ].filter((path): path is string => path !== null);
      if (removedPaths.length) {
        const { error: removeError } = await supabase.storage.from("store-assets").remove(removedPaths);
        if (removeError) {
          setNotice({ kind: "info", text: "Your changes were saved, but an older image could not be removed." });
        }
      }

      router.refresh();
    } catch (error) {
      if (uploadedPaths.length) {
        const { error: cleanupError } = await createSupabaseClient()
          .storage.from("store-assets").remove(uploadedPaths);
        if (cleanupError) {
          setNotice({
            kind: "error",
            text: `${error instanceof Error ? error.message : "Could not save your store changes."} Uploaded media cleanup also failed.`,
          });
          setSaving(false);
          return;
        }
      }
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not save your store changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function copyStoreUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setNotice({ kind: "success", text: "Storefront link copied to your clipboard." });
    } catch {
      setNotice({ kind: "error", text: "Clipboard access was blocked. Select the URL above to copy it." });
    }
  }

  async function shareStoreUrl() {
    if (!navigator.share) {
      await copyStoreUrl();
      return;
    }

    try {
      await navigator.share({
        title: `${draft.storeName.trim() || "My store"} on Digital Storefront`,
        text: "Take a look at my digital storefront.",
        url: publicUrl,
      });
      setNotice({ kind: "success", text: "Your share sheet was opened." });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNotice({ kind: "error", text: "This browser could not open the share sheet. Try copying the link instead." });
    }
  }

  return (
    <main className="dashboard-main store-management-main">
      <div className="store-management-heading">
        <div>
          <div className="dashboard-eyebrow"><Store size={14} /> STORE MANAGEMENT</div>
          <h1>My Store</h1>
          <p>Make your storefront feel unmistakably yours.</p>
        </div>
        <div className="store-management-heading-actions">
          <a className="dashboard-primary-button" href="#store-preview">
            <Eye size={16} /> Preview store
          </a>
        </div>
      </div>

      <section className="store-management-status" aria-label="Store status and link">
        <div className="store-status-summary">
          <span className={`store-status-dot${published ? " is-published" : ""}`} />
          <span>
            <strong>{published ? "Published" : "Unpublished"}</strong>
            <small>{published ? "Published setting saved; public storefront is coming soon." : "Only you can see this unpublished store."}</small>
          </span>
        </div>
        <label className="store-publish-toggle">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => {
              setPublished(event.currentTarget.checked);
              setNotice({
                kind: "info",
                text: "Save your changes to update the store's published setting.",
              });
            }}
          />
          <span className="store-toggle-track" aria-hidden="true"><i /></span>
          <span className="store-toggle-label">{published ? "Published" : "Publish store"}</span>
        </label>
        <div className="store-url-card">
          <label htmlFor="store-public-url">Public URL preview</label>
          <div className="store-public-url-row">
            <span className="store-url-globe"><Globe2 size={15} /></span>
            <input id="store-public-url" className="field" readOnly value={publicUrl} />
            <button className="store-icon-action" type="button" onClick={copyStoreUrl} aria-label="Copy storefront link" title="Copy link">
              <Copy size={16} />
            </button>
            <button className="store-icon-action" type="button" onClick={shareStoreUrl} aria-label="Share storefront link" title="Share link">
              <Share2 size={16} />
            </button>
          </div>
          <small>The customer-facing storefront page will be available in a later development phase.</small>
        </div>
      </section>

      {notice && (
        <div className={`store-notice is-${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
          {notice.kind === "success" ? <Check size={16} /> : notice.kind === "error" ? <span aria-hidden="true">!</span> : <Sparkles size={16} />}
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">×</button>
        </div>
      )}

      <div className="store-management-grid">
        <form className="store-editor-column" onSubmit={handleSubmit} noValidate>
          <section className="store-editor-card">
            <div className="store-editor-section-heading">
              <span className="store-section-icon"><Store size={17} /></span>
              <div><h2>Store details</h2><p>Introduce your brand and make it easy to find.</p></div>
            </div>
            <div className="store-form-grid">
              <div className="store-form-field">
                <label htmlFor="store-name">Store name <span>*</span></label>
                <input
                  id="store-name"
                  className={`field${errors.storeName ? " has-error" : ""}`}
                  value={draft.storeName}
                  maxLength={60}
                  placeholder="e.g. Maya's Studio"
                  aria-invalid={Boolean(errors.storeName)}
                  aria-describedby={errors.storeName ? "store-name-error" : undefined}
                  onChange={(event) => updateDraft("storeName", event.currentTarget.value)}
                />
                {errors.storeName && <small className="store-field-error" id="store-name-error">{errors.storeName}</small>}
              </div>
              <div className="store-form-field">
                <label htmlFor="store-username">Store username <span>*</span></label>
                <div className={`store-username-field${errors.username ? " has-error" : ""}`}>
                  <span>storefront.com/</span>
                  <input
                    id="store-username"
                    value={draft.username}
                    maxLength={30}
                    placeholder="your-name"
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={errors.username ? "store-username-error" : "store-username-hint"}
                    onChange={(event) => updateDraft("username", event.currentTarget.value.toLowerCase().replace(/\s+/g, "-"))}
                  />
                </div>
                {errors.username
                  ? <small className="store-field-error" id="store-username-error">{errors.username}</small>
                  : <small className="store-field-hint" id="store-username-hint">3–30 characters. Username availability is checked when you save.</small>}
              </div>
              <div className="store-form-field is-full">
                <label htmlFor="store-description">Store description <span>*</span></label>
                <textarea
                  id="store-description"
                  className={`field store-description-input${errors.description ? " has-error" : ""}`}
                  value={draft.description}
                  maxLength={240}
                  placeholder="What do you make, and who is it for?"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby="store-description-meta"
                  onChange={(event) => updateDraft("description", event.currentTarget.value)}
                />
                <div className="store-description-meta" id="store-description-meta">
                  {errors.description
                    ? <small className="store-field-error">{errors.description}</small>
                    : <small className="store-field-hint">A few words about the things you create.</small>}
                  <small>{draft.description.length}/240</small>
                </div>
              </div>
            </div>

            <div className="store-form-divider" />
            <div className="store-editor-subheading">
              <div><h3>Brand imagery</h3><p>Add a logo and a cover image to your storefront.</p></div>
              <span className="store-optional-tag">Optional</span>
            </div>
            <div className="store-image-upload-grid">
              <StoreImageUpload
                kind="logo"
                label="Store logo"
                description="PNG, JPG, or WebP · Up to 5 MB"
                image={draft.logoImage}
                onSelect={(image) => updateDraft("logoImage", image)}
                onRemove={() => updateDraft("logoImage", null)}
              />
              <StoreImageUpload
                kind="cover"
                label="Cover image"
                description="PNG, JPG, or WebP · Up to 5 MB"
                image={draft.coverImage}
                onSelect={(image) => updateDraft("coverImage", image)}
                onRemove={() => updateDraft("coverImage", null)}
              />
            </div>

            <div className="store-form-divider" />
            <div className="store-editor-subheading">
              <div><h3>Social links</h3><p>Connect your existing creator profiles.</p></div>
              <span className="store-optional-tag">Optional</span>
            </div>
            <div className="store-social-fields">
              {socialFields.map(({ key, label, placeholder, Icon }) => (
                <div className="store-form-field" key={key}>
                  <label htmlFor={`social-${key}`}><Icon size={15} /> {label}</label>
                  <input
                    id={`social-${key}`}
                    className={`field${errors.socialLinks ? " has-error" : ""}`}
                    type="url"
                    value={draft.socialLinks[key]}
                    placeholder={placeholder}
                    aria-invalid={Boolean(errors.socialLinks)}
                    aria-describedby={errors.socialLinks ? "social-links-error" : undefined}
                    onChange={(event) => updateSocial(key, event.currentTarget.value)}
                  />
                </div>
              ))}
              {errors.socialLinks && <small className="store-field-error" id="social-links-error">{errors.socialLinks}</small>}
            </div>
          </section>

          <section className="store-editor-card">
            <div className="store-editor-section-heading">
              <span className="store-section-icon"><Palette size={17} /></span>
              <div><h2>Store appearance</h2><p>Set the visual style for your customer-facing page.</p></div>
            </div>
            <div className="store-appearance-group">
              <div className="store-editor-subheading">
                <div><h3>Choose a theme</h3><p>Start with a look that fits your brand.</p></div>
              </div>
              <div className="store-theme-options">
                {themes.map((theme) => (
                  <button
                    className={`store-theme-option theme-swatch-${theme.id}${draft.theme === theme.id ? " is-selected" : ""}`}
                    type="button"
                    key={theme.id}
                    aria-pressed={draft.theme === theme.id}
                    onClick={() => updateDraft("theme", theme.id)}
                  >
                    <span className="store-theme-mini-preview"><i /><i /><i /></span>
                    <span className="store-theme-option-copy"><strong>{theme.name}</strong><small>{theme.description}</small></span>
                    {draft.theme === theme.id && <Check className="store-choice-check" size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="store-appearance-group">
              <div className="store-editor-subheading">
                <div><h3>Brand color</h3><p>Choose an accent color for buttons and highlights.</p></div>
                <span className="store-color-value">{draft.brandColor}</span>
              </div>
              <div className="store-color-options" role="radiogroup" aria-label="Brand color">
                {colors.map((color) => (
                  <button
                    className={`store-color-option${draft.brandColor === color.value ? " is-selected" : ""}`}
                    type="button"
                    key={color.value}
                    style={{ "--swatch": color.value } as CSSProperties}
                    role="radio"
                    aria-checked={draft.brandColor === color.value}
                    aria-label={color.name}
                    title={color.name}
                    onClick={() => updateDraft("brandColor", color.value)}
                  >
                    {draft.brandColor === color.value && <Check size={16} />}
                  </button>
                ))}
                <label className="store-custom-color">
                  <input
                    type="color"
                    value={draft.brandColor}
                    aria-label="Choose custom brand color"
                    onChange={(event) => updateDraft("brandColor", event.currentTarget.value)}
                  />
                  <span>Custom</span>
                </label>
              </div>
            </div>

            <div className="store-appearance-group">
              <div className="store-editor-subheading">
                <div><h3>Typography</h3><p>Set the tone of your storefront copy.</p></div>
              </div>
              <div className="store-choice-row">
                {([
                  { value: "sans", label: "Modern sans", sample: "Aa" },
                  { value: "serif", label: "Classic serif", sample: "Aa" },
                ] as { value: StoreTypography; label: string; sample: string }[]).map((item) => (
                  <button
                    className={`store-typography-option${draft.typography === item.value ? " is-selected" : ""}`}
                    type="button"
                    key={item.value}
                    aria-pressed={draft.typography === item.value}
                    onClick={() => updateDraft("typography", item.value)}
                  >
                    <span className={`store-font-sample is-${item.value}`}>{item.sample}</span>
                    <span>{item.label}</span>
                    {draft.typography === item.value && <Check size={15} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="store-appearance-group">
              <div className="store-editor-subheading">
                <div><h3>Product layout</h3><p>Choose how your products are arranged.</p></div>
              </div>
              <div className="store-choice-row">
                {([
                  { value: "grid", label: "Product grid", Icon: Grid2X2 },
                  { value: "list", label: "Compact list", Icon: AlignJustify },
                ] as { value: StoreProductLayout; label: string; Icon: LucideIcon }[]).map((item) => (
                  <button
                    className={`store-layout-option${draft.productLayout === item.value ? " is-selected" : ""}`}
                    type="button"
                    key={item.value}
                    aria-pressed={draft.productLayout === item.value}
                    onClick={() => updateDraft("productLayout", item.value)}
                  >
                    <item.Icon size={17} /> {item.label}
                    {draft.productLayout === item.value && <Check size={15} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="store-save-row">
              <span><Sparkles size={14} /> Your changes are saved to your account.</span>
              <button className="dashboard-primary-button" type="submit" disabled={saving}>
                <Check size={16} /> {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </section>
        </form>

        <aside className="store-preview-column" id="store-preview">
          <div className="store-preview-heading">
            <div>
              <span className="store-preview-title"><Eye size={16} /> Live preview</span>
              <p>Preview your branding and layout.</p>
            </div>
            <span className="store-preview-live"><i /> PREVIEW</span>
          </div>
          <StorefrontLivePreview draft={draft} />
          <div className="store-preview-footnote">
            <Globe2 size={15} />
            <span>This preview uses demonstration products; your branding and layout are saved to your store.</span>
          </div>
          <a className="store-preview-external-link" href="#store-public-url">
            View link details <ArrowUpRight size={14} />
          </a>
        </aside>
      </div>

      <div className="store-management-bottom-note">
        <span><Type size={15} /> Your account owns this store and its saved appearance.</span>
        <span><ExternalLink size={14} /> The public customer storefront is planned for a later phase.</span>
      </div>
    </main>
  );
}
