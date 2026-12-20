import Image from "next/image";
import { Plus } from "lucide-react";
import { GitHubMark } from "./profile-marks";
import "./toolbelt.css";

// Keep the original tool list local. Additional marks come from the CC0
// Logos and Simple Icons collections, distributed by Iconify.
const groups = [
  {
    title: "Design & research",
    tools: [
      ["Claude", "claude"],
      ["Figma", "figma"],
      ["Recraft", "recraft.png"],
      ["Adobe Creative Suite", "adobe"],
      ["ArtCraft", "artcraft.png"],
      ["Mobbin", "mobbin"],
      ["Optimal Workshop", "optimal"],
      ["UserTesting", "usertesting"],
      ["Ahrefs", "ahrefs"],
    ],
  },
  {
    title: "Apps & frontend",
    tools: [
      ["Xcode", "xcode-app"],
      ["Android Studio", "studio"],
      ["Next.js", "nextjs"],
      ["React", "react"],
      ["TypeScript", "typescript"],
      ["Tailwind CSS", "tailwind"],
      ["shadcn/ui", "shadcn"],
      ["Vite", "vite"],
      ["Storybook", "storybook"],
      ["Unity", "unity"],
    ],
  },
  {
    title: "Backend & hosting",
    tools: [
      ["VS Code", "vscode"],
      ["GitHub", "github"],
      ["Vercel", "vercel"],
      ["Supabase", "supabase"],
      ["Stripe", "stripe"],
      ["Sanity CMS", "sanity"],
      ["Bunny.net", "bunny"],
    ],
  },
  {
    title: "AI & automation",
    tools: [
      ["Claude Code", "claude-code"],
      ["Anthropic API", "anthropic"],
      ["OpenAI API", "openai-mark"],
      ["fal.ai", "fal.png"],
      ["ElevenLabs", "elevenlabs"],
      ["Resend", "resend"],
      ["Typeform", "typeform"],
    ],
  },
  {
    title: "Content & media",
    tools: [
      ["CleanShot X", "cleanshot.png"],
      ["CapCut", "capcut"],
      ["Blender", "blender"],
      ["Kling.ai", "kling"],
      ["Gemini", "gemini"],
      ["ChatGPT", "openai-mark"],
    ],
  },
  {
    title: "Collaboration",
    tools: [
      ["Slack", "slack"],
      ["Notion", "notion"],
      ["Miro", "miro"],
      ["Jira", "jira"],
      ["Asana", "asana"],
    ],
  },
] as const;

const count = groups.reduce((total, group) => total + group.tools.length, 0);
const preview = ["claude", "xcode-app", "github", "supabase", "blender", "slack", "notion"];
const monochrome = new Set([
  "optimal", "nextjs", "shadcn", "unity", "vercel", "anthropic", "openai-mark",
  "elevenlabs", "resend", "typeform", "capcut", "kling", "notion",
]);

function Mark({ icon }: { icon: string }) {
  if (icon === "github") return <GitHubMark />;
  return (
    <Image
      src={"/images/tools/tool-" + icon + (icon.endsWith(".png") ? "" : ".svg")}
      alt=""
      className={monochrome.has(icon) ? "dk-tool-mono" : undefined}
      width={32}
      height={32}
      unoptimized
    />
  );
}

export function Toolbelt() {
  return (
    <details id="toolbelt" className="dk-wrap dk-toolbelt">
      <summary>
        <span>My toolbelt</span>
        <span className="dk-tool-preview" aria-hidden="true">
          {preview.map((icon) => <span key={icon}><Mark icon={icon} /></span>)}
        </span>
        <span className="dk-tool-toggle">
          <span>See all {count}</span>
          <span>Show less</span>
          <Plus size={22} aria-hidden="true" />
        </span>
      </summary>
      <div className="dk-tool-list">
        {groups.map(({ title, tools }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul>
              {tools.map(([name, icon]) => (
                <li key={name}><Mark icon={icon} />{name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
