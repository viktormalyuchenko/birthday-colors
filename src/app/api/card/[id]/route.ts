import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import path from "node:path";
import colors from "@/data/birthday_colors.json";
import { heights, paint } from "@/lib/birthPoster";

for (const script of ["latin","cyrillic"]) {
  for (const weight of [500,700,900]) {
    const file = path.join(process.cwd(),"node_modules/@fontsource/roboto/files",
      `roboto-${script}-${weight}-normal.woff`);
    GlobalFonts.registerFromPath(file, "Poster"+script);
  }
}

export async function GET(request:Request, context:{params:Promise<{id:string}>}) {
  const {id}=await context.params;
  const format=new URL(request.url).searchParams.get("format") ?? "story";
  if(format!=="story" && format!=="portrait" && format!=="square" && format!=="og")
    return Response.json({error:"Expected story, portrait, square or og"},{status:400});

  const key=id==="today"
    ? new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Moscow",month:"2-digit",day:"2-digit"}).format(new Date()).replace("/","")
    : id;
  const data=colors[key as keyof typeof colors];
  if(!/^\d{4}$/.test(key) || !data)
    return Response.json({error:"Expected a valid MMDD date or today"},{status:404});

  const date=new Date(Date.UTC(2000,Number(key.slice(0,2))-1,Number(key.slice(2))))
    .toLocaleDateString("ru-RU",{day:"numeric",month:"long",timeZone:"UTC"});
  const canvas=createCanvas(format==="og"?1200:1080,heights[format]);
  paint(canvas.getContext("2d") as unknown as CanvasRenderingContext2D,{
    date,name:data.ru_name,hex:data.hex,words:data.ru_keywords,feature:data.ru_feature
  },format,"Inter, Arial, Posterlatin, Postercyrillic, sans-serif");
  return new Response(new Uint8Array(await canvas.encode("png")),{
    headers:{"Content-Type":"image/png","Cache-Control":id==="today"?"no-store":"public, max-age=600"}
  });
}
