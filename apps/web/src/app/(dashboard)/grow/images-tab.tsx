"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("grow");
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
      title={t("images.title")}
      action={
        <label className="ms-btn ms-btn-primary" style={{ cursor: "pointer" }}>
          {upload.isPending ? t("images.uploading") : t("images.upload")}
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
              const type = TYPES.find((known) => known === file.type);
              if (!type) return setProblem(t("images.badType"));
              if (file.size > MAX_BYTES) return setProblem(t("images.tooBig"));
              upload.mutate({ filename: file.name, contentType: type, data: await toBase64(file) });
            }}
          />
        </label>
      }
    >
      <p style={muted}>{t("images.note")}</p>
      {problem ? <ErrorLine error={{ message: problem }} /> : <ErrorLine error={upload.error} />}
      {data?.files.length === 0 ? (
        <p style={{ ...muted, marginTop: 16 }}>{t("images.empty")}</p>
      ) : null}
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
                <span style={muted}>
                  · {t("images.size", { kb: Math.max(1, Math.round(file.size / 1024)) })}
                </span>
              </div>
              <CopyLine value={url} label={t("copyLink")} />
            </div>
            <button
              type="button"
              className="ms-btn ms-btn-secondary ms-btn-sm"
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm(t("images.confirmDelete"))) {
                  remove.mutate({ id: file.id });
                }
              }}
            >
              {t("delete")}
            </button>
          </div>
        );
      })}
    </SectionCard>
  );
}
