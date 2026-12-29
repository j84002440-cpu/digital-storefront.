"use client";

import Image from "next/image";
import {
  AlertCircle,
  Check,
  FileDown,
  FileUp,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/client";

type Product = Database["public"]["Tables"]["products"]["Row"] & { coverUrl: string | null };
type ProductCategory = Product["category"];
type ProductStatus = Product["status"];
type ProductDraft = {
  title: string;
  slug: string;
  description: string;
  category: ProductCategory;
  price: string;
  status: ProductStatus;
  coverFile: File | null;
  coverPreview: string | null;
  coverPath: string | null;
  productFile: File | null;
  filePath: string | null;
  fileName: string | null;
  fileSize: number | null;
};

const categories: { id: ProductCategory; label: string }[] = [
  { id: "ebooks-guides", label: "E-books & guides" },
  { id: "templates", label: "Templates" },
  { id: "wallpapers", label: "Wallpapers" },
  { id: "digital-planners", label: "Digital planners" },
  { id: "design-resources", label: "Design resources" },
  { id: "online-courses", label: "Online courses" },
];

const coverTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const fileTypes: Record<string, string> = {
  "application/pdf": "pdf",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
  "application/epub+zip": "epub",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "audio/mpeg": "mp3",
  "video/mp4": "mp4",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
};

const emptyDraft: ProductDraft = {
  title: "",
  slug: "",
  description: "",
  category: "ebooks-guides",
  price: "",
  status: "draft",
  coverFile: null,
  coverPreview: null,
  coverPath: null,
  productFile: null,
  filePath: null,
  fileName: null,
  fileSize: null,
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatFileSize(size: number | null) {
  if (size === null) return "No file uploaded";
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function slugFromTitle(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 140)
    .replace(/-$/, "");
}

function categoryLabel(value: ProductCategory) {
  return categories.find((category) => category.id === value)?.label ?? value;
}

function productDraft(product: Product): ProductDraft {
  return {
    title: product.title,
    slug: product.slug,
    description: product.description,
    category: product.category,
    price: String(product.price),
    status: product.status,
    coverFile: null,
    coverPreview: product.coverUrl,
    coverPath: product.cover_image_path,
    productFile: null,
    filePath: product.file_path,
    fileName: product.file_name,
    fileSize: product.file_size,
  };
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("This image could not be previewed. Try another file."));
    };
    reader.onerror = () => reject(new Error("This image could not be read. Try another file."));
    reader.readAsDataURL(file);
  });
}

export function ProductManagement({
  initialProducts,
  storeId,
  ownerId,
}: {
  initialProducts: Product[];
  storeId: string;
  ownerId: string;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ProductCategory>("all");
  const [editing, setEditing] = useState<Product | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return products.filter((product) => (
      (!query || product.title.toLocaleLowerCase().includes(query) || product.slug.includes(query))
      && (statusFilter === "all" || product.status === statusFilter)
      && (categoryFilter === "all" || product.category === categoryFilter)
    ));
  }, [products, search, statusFilter, categoryFilter]);

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setSlugEdited(false);
    setEditorOpen(true);
    setError("");
    setNotice("");
  }

  function openEdit(product: Product) {
    setEditing(product);
    setDraft(productDraft(product));
    setSlugEdited(true);
    setEditorOpen(true);
    setError("");
    setNotice("");
  }

  function closeEditor() {
    if (saving) return;
    setEditorOpen(false);
    setEditing(null);
    setDraft(emptyDraft);
    setSlugEdited(false);
    setError("");
  }

  async function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!coverTypes[file.type]) {
      setError("Choose a PNG, JPG, or WebP cover image.");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Cover images must be 5 MB or smaller.");
      input.value = "";
      return;
    }
    try {
      const coverPreview = await readImage(file);
      setDraft((current) => ({ ...current, coverFile: file, coverPreview }));
      setError("");
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Could not read this image.");
      input.value = "";
    }
  }

  function handleProductFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!fileTypes[file.type]) {
      setError("Choose a PDF, ZIP, EPUB, image, MP3, MP4, DOCX, or PPTX file.");
      input.value = "";
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("Digital product files must be 50 MB or smaller.");
      input.value = "";
      return;
    }
    setDraft((current) => ({
      ...current,
      productFile: file,
      fileName: file.name,
      fileSize: file.size,
    }));
    setError("");
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.title.trim();
    const slug = draft.slug.trim().toLowerCase();
    const numericPrice = Number(draft.price);
    if (!title || title.length > 120) {
      setError("Enter a product name between 1 and 120 characters.");
      return;
    }
    if (!slug || slug.length > 140 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setError("Use a unique URL slug with lowercase letters, numbers, and single hyphens.");
      return;
    }
    if (draft.description.length > 5000) {
      setError("Descriptions must be 5,000 characters or fewer.");
      return;
    }
    if (!draft.price.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Enter a valid price of PKR 0 or more.");
      return;
    }
    if (draft.status === "published" && !draft.productFile && !draft.filePath) {
      setError("Upload the digital product file before publishing.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    const productId = editing?.id ?? crypto.randomUUID();
    const uploaded: { bucket: "product-covers" | "digital-products"; path: string }[] = [];
    try {
      const supabase = createClient();
      let coverPath = draft.coverPath;
      if (draft.coverFile) {
        const path = `${ownerId}/${productId}/covers/${crypto.randomUUID()}.${coverTypes[draft.coverFile.type]}`;
        const { error: uploadError } = await supabase.storage.from("product-covers").upload(path, draft.coverFile, {
          contentType: draft.coverFile.type,
          upsert: false,
        });
        if (uploadError) throw new Error(`Could not upload the cover image: ${uploadError.message}`);
        uploaded.push({ bucket: "product-covers", path });
        coverPath = path;
      }

      let filePath = draft.filePath;
      let fileName = draft.fileName;
      let fileSize = draft.fileSize;
      if (draft.productFile) {
        const path = `${ownerId}/${productId}/files/${crypto.randomUUID()}.${fileTypes[draft.productFile.type]}`;
        const { error: uploadError } = await supabase.storage.from("digital-products").upload(path, draft.productFile, {
          contentType: draft.productFile.type,
          upsert: false,
        });
        if (uploadError) throw new Error(`Could not upload the product file: ${uploadError.message}`);
        uploaded.push({ bucket: "digital-products", path });
        filePath = path;
        fileName = draft.productFile.name;
        fileSize = draft.productFile.size;
      }

      const values = {
        id: productId,
        store_id: storeId,
        owner_id: ownerId,
        title,
        slug,
        description: draft.description.trim(),
        category: draft.category,
        price: numericPrice,
        currency: "PKR" as const,
        status: draft.status,
        cover_image_path: coverPath,
        file_path: filePath,
        file_name: fileName,
        file_size: fileSize,
      };
      const result = editing
        ? await supabase.from("products").update(values).eq("id", editing.id).eq("owner_id", ownerId).select().single()
        : await supabase.from("products").insert(values).select().single();
      if (result.error) {
        if (result.error.code === "23505") {
          throw new Error("This product URL is already in use. Choose a different slug.");
        }
        throw new Error(`Could not save the product: ${result.error.message}`);
      }

      const savedProduct: Product = {
        ...result.data,
        coverUrl: coverPath
          ? supabase.storage.from("product-covers").getPublicUrl(coverPath).data.publicUrl
          : null,
      };
      setProducts((current) => (
        editing
          ? current.map((product) => product.id === savedProduct.id ? savedProduct : product)
          : [savedProduct, ...current]
      ));
      setEditing(null);
      setEditorOpen(false);
      setDraft(emptyDraft);
      setSlugEdited(false);
      setNotice(editing ? "Product changes saved." : "Product created and saved as a draft.");

      const removed = [
        editing?.cover_image_path && editing.cover_image_path !== coverPath
          ? { bucket: "product-covers" as const, path: editing.cover_image_path }
          : null,
        editing?.file_path && editing.file_path !== filePath
          ? { bucket: "digital-products" as const, path: editing.file_path }
          : null,
      ].filter((asset): asset is { bucket: "product-covers" | "digital-products"; path: string } => asset !== null);
      for (const asset of removed) {
        const { error: removeError } = await supabase.storage.from(asset.bucket).remove([asset.path]);
        if (removeError) setNotice("Product saved, but an older file could not be removed from storage.");
      }
    } catch (saveError) {
      if (uploaded.length) {
        const supabase = createClient();
        for (const asset of uploaded) {
          const { error: cleanupError } = await supabase.storage.from(asset.bucket).remove([asset.path]);
          if (cleanupError) {
            setError("Saving failed and an uploaded file could not be cleaned up. Contact support if storage remains in use.");
            setSaving(false);
            return;
          }
        }
      }
      setError(saveError instanceof Error ? saveError.message : "Could not save the product.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { data, error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id)
        .eq("owner_id", ownerId)
        .select("id")
        .maybeSingle();
      if (deleteError) throw new Error(`Could not delete the product: ${deleteError.message}`);
      if (!data) throw new Error("This product was not found. Refresh and try again.");

      setProducts((current) => current.filter((item) => item.id !== product.id));
      const assets = [
        product.cover_image_path ? { bucket: "product-covers" as const, path: product.cover_image_path } : null,
        product.file_path ? { bucket: "digital-products" as const, path: product.file_path } : null,
      ].filter((asset): asset is { bucket: "product-covers" | "digital-products"; path: string } => asset !== null);
      for (const asset of assets) {
        const { error: removeError } = await supabase.storage.from(asset.bucket).remove([asset.path]);
        if (removeError) {
          setNotice("Product deleted, but a media file could not be removed from storage.");
          return;
        }
      }
      setNotice("Product deleted.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the product.");
    }
  }

  async function toggleProductStatus(product: Product) {
    const nextStatus: ProductStatus = product.status === "published" ? "draft" : "published";
    if (nextStatus === "published" && !product.file_path) {
      setError(`Upload a digital file before publishing "${product.title}".`);
      return;
    }
    setError("");
    try {
      const supabase = createClient();
      const { data, error: updateError } = await supabase
        .from("products")
        .update({ status: nextStatus })
        .eq("id", product.id)
        .eq("owner_id", ownerId)
        .select()
        .single();
      if (updateError) throw new Error(`Could not update product status: ${updateError.message}`);
      setProducts((current) => current.map((item) => item.id === product.id ? { ...data, coverUrl: product.coverUrl } : item));
      setNotice(`Product ${nextStatus === "published" ? "published" : "moved to drafts"}.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update product status.");
    }
  }

  return (
    <main className="dashboard-main product-management-main">
      <div className="dashboard-heading product-management-heading">
        <div>
          <p className="dashboard-overline">YOUR CATALOG</p>
          <h1>Products</h1>
          <p className="dashboard-subtitle">Create, organize, and manage your digital products.</p>
        </div>
        <button className="dashboard-primary-button" type="button" onClick={openCreate}>
          <Plus size={16} /> Add product
        </button>
      </div>

      <div className="product-summary-row">
        <div><strong>{products.length}</strong><span>Total products</span></div>
        <div><strong>{products.filter((product) => product.status === "published").length}</strong><span>Published</span></div>
        <div><strong>{products.filter((product) => product.status === "draft").length}</strong><span>Drafts</span></div>
      </div>

      {notice && <div className="product-feedback is-success" role="status"><Check size={16} />{notice}</div>}
      {error && !editorOpen && <div className="product-feedback is-error" role="alert"><AlertCircle size={16} />{error}</div>}

      <section className="dashboard-panel product-catalog-panel" aria-label="Product catalog">
        <div className="product-catalog-toolbar">
          <label className="product-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Search products"
              aria-label="Search products"
            />
          </label>
          <label className="product-filter">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.currentTarget.value as typeof statusFilter)}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
          </label>
          <label className="product-filter">
            <span>Category</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.currentTarget.value as typeof categoryFilter)}>
              <option value="all">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
            </select>
          </label>
        </div>

        {visibleProducts.length ? (
          <div className="product-table-scroll">
            <table className="product-table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Digital file</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {visibleProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-table-title">
                        <span className="product-cover-thumb">
                          {product.coverUrl
                            ? <Image src={product.coverUrl} alt="" fill unoptimized sizes="48px" />
                            : <Package size={18} aria-hidden="true" />}
                        </span>
                        <span><strong>{product.title}</strong><small>/{product.slug}</small></span>
                      </div>
                    </td>
                    <td>{categoryLabel(product.category)}</td>
                    <td className="product-price">{formatPrice(product.price)}</td>
                    <td>{product.file_name ? <span className="product-file-label"><FileDown size={14} />{product.file_name}</span> : <span className="product-no-file">Not uploaded</span>}</td>
                    <td><span className={`product-status is-${product.status}`}><i />{product.status}</span></td>
                    <td>
                      <div className="product-row-actions">
                        <button type="button" onClick={() => void toggleProductStatus(product)} aria-label={`Move ${product.title} ${product.status === "published" ? "to drafts" : "to published"}`} title={product.status === "published" ? "Move to drafts" : "Publish"}>
                          {product.status === "published" ? <X size={15} /> : <Check size={15} />}
                        </button>
                        <button type="button" onClick={() => openEdit(product)} aria-label={`Edit ${product.title}`} title="Edit product"><Pencil size={15} /></button>
                        <button type="button" onClick={() => void deleteProduct(product)} aria-label={`Delete ${product.title}`} title="Delete product"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="product-empty-state">
            <span><Package size={22} /></span>
            <h2>{products.length ? "No matching products" : "Your catalog is ready"}</h2>
            <p>{products.length ? "Try a different search or filter." : "Add your first digital product to start building your catalog."}</p>
            {!products.length && <button className="dashboard-primary-button" type="button" onClick={openCreate}><Plus size={16} /> Add your first product</button>}
          </div>
        )}
        <div className="product-catalog-footer">
          <span>Showing {visibleProducts.length} of {products.length} products</span>
          <span>Product files are private and available only to your account.</span>
        </div>
      </section>

      <div className="product-phase-note">
        Product publishing saves catalog status; the public storefront and customer checkout are upcoming roadmap phases.
      </div>

      {editorOpen && (
        <ProductEditor
          draft={draft}
          error={error}
          isEditing={editing !== null}
          slugEdited={slugEdited}
          onSlugEdited={() => setSlugEdited(true)}
          saving={saving}
          onDraftChange={setDraft}
          onCoverChange={handleCoverChange}
          onProductFileChange={handleProductFileChange}
          onSave={saveProduct}
          onClose={closeEditor}
        />
      )}
    </main>
  );
}

function ProductEditor({
  draft,
  error,
  isEditing,
  slugEdited,
  onSlugEdited,
  saving,
  onDraftChange,
  onCoverChange,
  onProductFileChange,
  onSave,
  onClose,
}: {
  draft: ProductDraft;
  error: string;
  isEditing: boolean;
  slugEdited: boolean;
  onSlugEdited: () => void;
  saving: boolean;
  onDraftChange: (draft: ProductDraft) => void;
  onCoverChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onProductFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  return (
    <div className="product-editor-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="product-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="product-editor-title">
        <div className="product-editor-heading">
          <div>
            <p className="dashboard-overline">{isEditing ? "PRODUCT DETAILS" : "NEW PRODUCT"}</p>
            <h2 id="product-editor-title">{isEditing ? "Edit product" : "Add a product"}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close product editor"><X size={19} /></button>
        </div>
        {error && <div className="product-feedback is-error" role="alert"><AlertCircle size={16} />{error}</div>}
        <form className="product-editor-form" onSubmit={onSave}>
          <div className="product-editor-grid">
            <label className="product-editor-field">
              <span>Product name <i>*</i></span>
              <input className="field" required autoFocus maxLength={120} value={draft.title} onChange={(event) => {
                const title = event.currentTarget.value;
                onDraftChange({ ...draft, title, slug: slugEdited ? draft.slug : slugFromTitle(title) });
              }} placeholder="e.g. The Sunday Reset Planner" />
            </label>
            <label className="product-editor-field">
              <span>Product URL <i>*</i></span>
              <input className="field" required maxLength={140} value={draft.slug} onChange={(event) => {
                onSlugEdited();
                onDraftChange({ ...draft, slug: event.currentTarget.value.toLowerCase().replace(/\s+/g, "-") });
              }} placeholder="sunday-reset-planner" />
            </label>
            <label className="product-editor-field">
              <span>Category <i>*</i></span>
              <select className="field" value={draft.category} onChange={(event) => onDraftChange({ ...draft, category: event.currentTarget.value as ProductCategory })}>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
              </select>
            </label>
            <label className="product-editor-field">
              <span>Price (PKR) <i>*</i></span>
              <input className="field" required type="number" min="0" step="0.01" value={draft.price} onChange={(event) => onDraftChange({ ...draft, price: event.currentTarget.value })} placeholder="0.00" />
            </label>
            <label className="product-editor-field is-full">
              <span>Description</span>
              <textarea className="field" rows={4} maxLength={5000} value={draft.description} onChange={(event) => onDraftChange({ ...draft, description: event.currentTarget.value })} placeholder="Describe what customers will get." />
              <small>{draft.description.length}/5,000 characters</small>
            </label>
            <label className="product-editor-field">
              <span>Product status</span>
              <select className="field" value={draft.status} onChange={(event) => onDraftChange({ ...draft, status: event.currentTarget.value as ProductStatus })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <small>The public storefront will be added in a later phase.</small>
            </label>
            <div className="product-editor-field">
              <span>Cover image</span>
              <label className="product-upload-control">
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void onCoverChange(event)} />
                <ImagePlus size={16} /> Choose image
              </label>
              <small>PNG, JPG, WebP · 5 MB max</small>
              {draft.coverPreview && (
                <div className="product-upload-preview">
                  <Image src={draft.coverPreview} alt="Product cover preview" fill unoptimized sizes="180px" />
                  <button type="button" onClick={() => onDraftChange({ ...draft, coverFile: null, coverPreview: null, coverPath: null })} aria-label="Remove cover image"><X size={15} /></button>
                </div>
              )}
            </div>
            <div className="product-editor-field is-full">
              <span>Digital product file <i>* to publish</i></span>
              <label className="product-upload-control">
                <input type="file" accept=".pdf,.zip,.epub,.png,.jpg,.jpeg,.webp,.mp3,.mp4,.docx,.pptx" onChange={onProductFileChange} />
                <FileUp size={16} /> {draft.productFile ? "Replace file" : draft.fileName ? "Replace uploaded file" : "Choose product file"}
              </label>
              <small>PDF, ZIP, EPUB, images, MP3, MP4, DOCX, PPTX · 50 MB max · Private to your account</small>
              {draft.fileName && (
                <div className="product-selected-file">
                  <FileDown size={16} />
                  <span><strong>{draft.fileName}</strong><small>{formatFileSize(draft.fileSize)}</small></span>
                  <button type="button" onClick={() => onDraftChange({ ...draft, productFile: null, filePath: null, fileName: null, fileSize: null })} aria-label="Remove digital product file"><X size={15} /></button>
                </div>
              )}
            </div>
          </div>
          <div className="product-editor-actions">
            <button className="dashboard-secondary-button" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="dashboard-primary-button" type="submit" disabled={saving}>
              <Check size={16} /> {saving ? "Saving…" : isEditing ? "Save product" : "Create product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
