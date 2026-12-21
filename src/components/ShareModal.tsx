"use client";

import { useEffect, useRef, useState } from "react";
import { renderColorCard, type ColorCardFormat } from "./renderColorCard";

interface ShareProps {
  colorHex: string;
  colorName: string;
  colorEnName: string;
  dateText: string;
  textColor: string;
  feature: string;
}

const action = "rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10 disabled:opacity-50";

export default function ShareModal(props: ShareProps) {
  const { colorHex, colorName, colorEnName, dateText, textColor, feature } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<ColorCardFormat>("post");
  const [asset, setAsset] = useState<{ url: string; file: File } | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isOpen || !canvas) return;
    let active = true;
    let objectUrl: string | undefined;
    const unavailable = () => setStatus("Не удалось создать картинку. Ссылкой всё ещё можно поделиться.");
    try {
      renderColorCard(canvas, { colorHex, colorName, colorEnName, dateText, feature }, format);
      canvas.toBlob((blob) => {
        if (!active) return;
        if (!blob) return unavailable();
        const file = new File([blob], `colorstrology-${format}.png`, { type: "image/png" });
        objectUrl = URL.createObjectURL(blob);
        setCanShareFile(Boolean(navigator.canShare?.({ files: [file] })));
        setAsset({ url: objectUrl, file });
      }, "image/png");
    } catch {
      unavailable();
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, format, colorHex, colorName, colorEnName, dateText, feature]);

  function open() {
    const { origin, pathname } = window.location;
    setUrl(origin + pathname);
    setStatus("");
    setAsset(null);
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Ссылка скопирована.");
    } catch {
      setStatus("Не удалось скопировать автоматически. Выдели ссылку и скопируй её вручную.");
    }
  }

  async function share() {
    if (!asset) return;
    try {
      await navigator.share({ files: [asset.file], title: colorName, text: `Мой цвет: ${colorName}. ${url}` });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setStatus("Не удалось открыть меню отправки. Можно скачать PNG.");
      }
    }
  }

  return (
    <>
      <button type="button" onClick={open}
        className="mt-6 md:mt-0 px-8 py-4 rounded-full font-bold shadow-lg flex-shrink-0 transition-transform active:scale-95 cursor-pointer"
        style={{ backgroundColor: textColor, color: colorHex }}>
        Поделиться
      </button>
      <dialog ref={dialogRef} aria-labelledby="color-card-heading" onClose={() => { setIsOpen(false); setAsset(null); }}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%_-_1.5rem)] max-w-[480px] overflow-y-auto rounded-[28px] border border-white/15 bg-[#212025] px-4 py-4 text-white shadow-2xl backdrop:bg-black/75 sm:px-6">
        <header className="mb-3 flex items-center justify-between gap-3">
          <h2 id="color-card-heading" className="m-0 text-lg font-bold">Поделиться цветом</h2>
          <form method="dialog"><button type="submit" className={action} aria-label="Закрыть">✕</button></form>
        </header>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Формат карточки">
          {(["post", "story"] as const).map((value) => (
            <button key={value} type="button" className={`${action} ${value === format ? "bg-white/20" : ""}`}
              aria-pressed={format === value}
              onClick={() => { if (value !== format) { setAsset(null); setStatus(""); setFormat(value); } }}>
              {value === "post" ? "Пост 4:5" : "Сторис 9:16"}
            </button>
          ))}
        </div>
        <canvas ref={canvasRef} role="img" aria-label={`Карточка: ${colorName}`}
          className="mx-auto mb-3 block h-auto max-h-[46dvh] w-auto max-w-full rounded-2xl"
          style={{ aspectRatio: format === "post" ? "4 / 5" : "9 / 16" }} />
        <div className="flex flex-wrap gap-2">
          {asset ? <a className={`${action} bg-white !text-black hover:!bg-neutral-200`} href={asset.url} download={asset.file.name}>Скачать PNG</a>
            : <button className={action} disabled>Скачать PNG</button>}
          {asset && canShareFile && <button className={action} type="button" onClick={share}>Отправить картинку</button>}
          <button className={action} type="button" onClick={copy}>Копировать ссылку</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/80">
          <a target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}>Telegram</a>
          <a target="_blank" rel="noreferrer" href={`https://vk.com/share.php?url=${encodeURIComponent(url)}`}>ВКонтакте</a>
        </div>
        <input aria-label="Ссылка на цвет" className="mt-2 w-full rounded-md bg-black/20 p-2 text-xs text-white/80" value={url} readOnly />
        {status && <p className="mt-2 text-sm text-white/80" role="status">{status}</p>}
      </dialog>
    </>
  );
}
