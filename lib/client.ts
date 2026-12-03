import type { Action, Session } from "./types";

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { error?: string }).error || `http_${r.status}`);
  return j as T;
}

export const analyze = (body: unknown) => post<{ session: Session }>("/api/analyze", body).then((r) => r.session);
export const sendAction = (session: Session, action: Action) => post<{ session: Session }>("/api/act", { session, action }).then((r) => r.session);

/** Downscale a phone photo to <=1280px JPEG so uploads are small and cheap for the model. */
export function fileToDataUrl(file: File, max = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("bad_image"));
    img.src = URL.createObjectURL(file);
  });
}
