"use client";

import { useEffect, useRef, useState } from "react";


import { paint, heights, type Format, type Props } from "@/lib/birthPoster";

export default function BirthPoster(p:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const ref=useRef<HTMLCanvasElement>(null);
  const [status,setStatus]=useState("");
  const [format,setFormat]=useState<Format>("story");
  useEffect(()=>{
    if(open && ref.current) paint(ref.current.getContext("2d")!,p,format);
  },[open,p,format]);
  function save(){
    const a=document.createElement("a");
    a.download="colorstrology.png";
    a.href=ref.current!.toDataURL("image/png");
    a.click();
  }
  async function share(){
    try {
      const blob=await new Promise<Blob|null>(resolve=>ref.current!.toBlob(resolve));
      if(blob){
        const files=[new File([blob],"colorstrology.png",{type:"image/png"})];
        if(navigator.canShare?.({files})){
          await navigator.share({files});
          return;
        }
      }
      setStatus("Отправка файла недоступна. Скачайте PNG и прикрепите его к сообщению.");
    } catch(e){
      if(!(e instanceof Error && e.name==="AbortError")) setStatus("Не удалось отправить. Сохраните PNG.");
    }
  }
  return <>
    <button type="button" aria-haspopup="dialog" className="cursor-pointer rounded-full px-5 py-3 text-sm font-bold" style={{background:p.ink,color:p.hex}}
      onClick={()=>{setStatus("");setOpen(true);dialog.current?.showModal()}}>Поделиться</button>
    <dialog ref={dialog} aria-label="Поделиться цветом" onClose={()=>setOpen(false)}
      onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}
      className="m-auto rounded-3xl bg-white text-gray-900 max-h-[94dvh] w-[min(94vw,440px)] backdrop:bg-black/60 overscroll-contain">
      <div className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-xl">Мой цвет рождения</h2>
        <button type="button" onClick={()=>dialog.current?.close()} className="cursor-pointer text-3xl w-11 h-11" aria-label="Закрыть">×</button>
      </div>
      <div className="grid gap-4 items-center">
    <canvas ref={ref} width={1080} height={heights[format]} aria-label={"Карточка цвета "+p.name} className="max-w-full max-h-[54svh] w-auto h-auto mx-auto rounded-2xl shadow-xl" />
    <div role="group" aria-label="Формат карточки" className="flex rounded-xl bg-gray-100 p-1 text-sm font-bold">
      {(["story","portrait","square"] as const).map((key,i)=>
        <button key={key} type="button" aria-pressed={format===key}
          className="flex-1 cursor-pointer rounded-lg py-2 aria-pressed:bg-white aria-pressed:shadow-sm"
          onClick={()=>{setFormat(key);setStatus("")}}>{["9:16","4:5","1:1"][i]}</button>)}
    </div>
    <div className="min-w-0 rounded-3xl bg-white text-gray-900 break-words">
      <div className="flex gap-2 text-sm font-bold">
        <button onClick={save} className="flex-1 py-4 rounded-xl bg-gray-900 text-white cursor-pointer">Скачать PNG</button>
        <button onClick={share} className="flex-1 py-4 rounded-xl bg-indigo-100 text-indigo-900 cursor-pointer">Поделиться</button>
      </div>
      <p role="status" className="text-sm mt-2">{status}</p>
    </div>
    </div>
    </div>
    </dialog>
  </>
}
