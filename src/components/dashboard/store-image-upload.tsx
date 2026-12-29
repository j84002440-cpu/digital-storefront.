"use client";

import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import type { StorefrontImage } from "@/data/storefront";

type StoreImageUploadProps = {
  label: string;
  description: string;
  image: StorefrontImage | null;
  onSelect: (image: StorefrontImage) => void;
  onRemove: () => void;
  kind: "logo" | "cover";
};

const maximumImageSize = 5 * 1024 * 1024;

export function StoreImageUpload({
  label,
  description,
  image,
  onSelect,
  onRemove,
  kind,
}: StoreImageUploadProps) {
  const inputId = useId();
  const errorId = useId();
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPG, or WebP image.");
      input.value = "";
      return;
    }

    if (file.size > maximumImageSize) {
      setError("Images must be 5 MB or smaller.");
      input.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("This image could not be previewed. Try another file.");
        input.value = "";
        return;
      }

      setError("");
      onSelect({ dataUrl: reader.result, fileName: file.name, file });
    };
    reader.onerror = () => {
      setError("This image could not be read. Try another file.");
      input.value = "";
    };
    reader.readAsDataURL(file);
  }

  function handleRemove() {
    setError("");
    onRemove();
  }

  return (
    <div className={`store-image-upload is-${kind}`}>
      <label className="store-image-upload-target" htmlFor={inputId}>
        <input
          id={inputId}
          className="sr-only"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-describedby={error ? errorId : undefined}
          onChange={handleChange}
        />
        {image ? (
          <span className="store-image-upload-preview">
            <Image
              src={image.dataUrl}
              alt={`${label} preview`}
              fill
              unoptimized
              sizes={kind === "cover" ? "320px" : "64px"}
            />
          </span>
        ) : (
          <span className="store-image-upload-icon"><ImagePlus size={19} /></span>
        )}
        <span className="store-image-upload-copy">
          <strong>{image ? image.fileName : label}</strong>
          <small>{description}</small>
        </span>
        <span className="store-image-upload-action">{image ? "Replace" : "Upload"}</span>
      </label>
      {image && (
        <button
          className="store-image-remove"
          type="button"
          onClick={handleRemove}
          aria-label={`Remove ${label.toLowerCase()}`}
        >
          <Trash2 size={14} />
        </button>
      )}
      {error && <p className="store-field-error" id={errorId} role="alert">{error}</p>}
    </div>
  );
}
