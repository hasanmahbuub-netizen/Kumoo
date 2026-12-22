'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { shrinkImage } from '@/lib/shrink-image';

const iconButton =
  'flex h-9 w-9 items-center justify-center rounded-full bg-white text-kumo-dark shadow-sm transition-colors hover:bg-kumo-dark hover:text-white disabled:pointer-events-none disabled:opacity-40';

async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', await shrinkImage(file), 'photo.jpg');
  const response = await fetch('/api/admin/upload', { method: 'POST', body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? 'The photo could not be uploaded.');
  return result.url;
}

export function ImageField({
  images,
  onChange,
  onBusy,
}: {
  images: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  onBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);

  const addFiles = async (files: File[]) => {
    if (!files.length || uploading) return;
    setUploading(files.length);
    onBusy(true);
    for (const file of files) {
      try {
        const url = await upload(file);
        onChange((current) => [...current, url]);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'The photo could not be uploaded.');
      }
      setUploading((count) => count - 1);
    }
    onBusy(false);
  };
  const move = (index: number, by: number) =>
    onChange((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addFiles([...event.dataTransfer.files]);
      }}
    >
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {images.map((url, index) => (
          <li
            key={`${url}-${index}`}
            className="relative aspect-[4/5] overflow-hidden rounded-[14px] border border-kumo-border bg-kumo-offwhite"
          >
            <Image src={url} alt={`Photo ${index + 1}`} fill sizes="240px" className="object-cover" />
            {index === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-kumo-dark px-2.5 py-0.5 text-[12px] font-bold text-white">
                Cover
              </span>
            )}
            <button
              type="button"
              aria-label={`Remove photo ${index + 1}`}
              className={`${iconButton} absolute right-2 top-2`}
              onClick={() => onChange((current) => current.filter((_, position) => position !== index))}
            >
              <X size={16} />
            </button>
            <div className="absolute inset-x-2 bottom-2 flex justify-between">
              <button
                type="button"
                aria-label={`Move photo ${index + 1} earlier`}
                className={iconButton}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                aria-label={`Move photo ${index + 1} later`}
                className={iconButton}
                disabled={index === images.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            disabled={uploading > 0}
            onClick={() => input.current?.click()}
            className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-kumo-border bg-kumo-offwhite px-3 text-center text-[14px] font-bold text-kumo-dark/80 transition-colors hover:border-kumo-terracotta hover:text-kumo-terracotta"
          >
            <ImagePlus size={22} aria-hidden />
            <span aria-live="polite">{uploading ? `Uploading ${uploading}…` : 'Add photos'}</span>
          </button>
        </li>
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Choose photos"
        onChange={(event) => {
          addFiles([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
