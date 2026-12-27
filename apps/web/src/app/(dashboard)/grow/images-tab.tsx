"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";
import { CopyLine, ErrorLine, muted } from "./parts";

const TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;
const MAX_BYTES = 2 * 1024 * 1024;

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.readAsDataURL(file);
  });
}

export function ImagesTab() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data } = useQuery(trpc.growth.media.list.queryOptions());
  const [problem, setProblem] = useState<string | null>(null);
  const refresh = {
    onSuccess: () => queryClient.invalidateQueries(trpc.growth.media.pathFilter()),
  };
  const upload = useMutation(trpc.growth.media.upload.mutationOptions(refresh));
  const remove = useMutation(trpc.growth.media.delete.mutationOptions(refresh));

  return (
    <SectionCard
      title="Images"
      action={
        <label className="ms-btn ms-btn-primary" style={{ cursor: "pointer" }}>
          {upload.isPending ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept={TYPES.join(",")}
            style={{ display: "none" }}
            disabled={upload.isPending}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              setProblem(null);
              const type = TYPES.find((t) => t === file.type);
              if (!type) return setProblem("Use a PNG, JPEG, GIF or WebP image.");
              if (file.size > MAX_BYTES) return setProblem("Images can be up to 2 MB.");
              upload.mutate({ filename: file.name, contentType: type, data: await toBase64(file) });
            }}
          />
        </label>
      }
    >
      <p style={muted}>
        Upload an image, then paste its link into an email or a template. Anyone with the link can
        see the image.
      </p>
      {problem ? <ErrorLine error={{ message: problem }} /> : <ErrorLine error={upload.error} />}
      {data?.files.length === 0 ? <p style={{ ...muted, marginTop: 16 }}>No images yet.</p> : null}
      {data?.files.map((file) => {
        const url = `${data.baseUrl}/media/${file.id}`;
        return (
          <div
            key={file.id}
            style={{
              display: "flex",
              gap: 14,
              alignItems: "center",
              borderTop: "1px solid var(--ms-line)",
              marginTop: 14,
              paddingTop: 14,
            }}
          >
            {/* biome-ignore lint/performance/noImgElement: a stored upload, served as is */}
            <img
              src={`/media/${file.id}`}
              alt=""
              style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6, flex: "none" }}
            />
            <div style={{ flex: "1 1 auto", minWidth: 0 }}>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {file.filename}{" "}
                <span style={muted}>· {Math.max(1, Math.round(file.size / 1024))} KB</span>
              </div>
              <CopyLine value={url} label="Copy link" />
            </div>
            <button
              type="button"
              className="ms-btn ms-btn-secondary ms-btn-sm"
              disabled={remove.isPending}
              onClick={() => {
                if (
                  window.confirm("Delete this image? Emails that use it will show a broken image.")
                ) {
                  remove.mutate({ id: file.id });
                }
              }}
            >
              Delete
            </button>
          </div>
        );
      })}
    </SectionCard>
  );
}
