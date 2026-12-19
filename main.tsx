import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  ArrowDown,
  ArrowUpRight,
  Download,
  Monitor,
  Sparkles,
  Mic,
  MessageCircle,
  Laptop,
  Check,
} from "lucide-react";
import { track } from "./analytics";
import "@fontsource-variable/inter";
import "./style.css";

const releases = "https://github.com/tsenta/desktop-releases/releases";
const files = {
  "Apple Silicon": "Tsenta-mac-arm64.dmg",
  Intel: "Tsenta-mac-x64.dmg",
  Windows: "Tsenta-Setup-x64.exe",
};
function detect() {
  const ua = navigator.userAgent;
  if (
    /Android|iPhone|iPad|Mobile|CrOS/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  )
    return "unsupported";
  if (/Windows/.test(ua)) return "Windows";
  if (/Macintosh/.test(ua)) return "macOS";
  return /Linux/.test(ua) ? "Linux" : "unknown";
}
const detected = detect();
function DownloadPanel({
  platform,
  set,
}: {
  platform: string;
  set: (value: string) => void;
}) {
  const [chip, choose] = useState<"Intel" | "Apple Silicon" | "">("");
  const choice = platform === "Windows" ? "Windows" : chip;
  return (
    <section id="download" className="grid lg:grid-cols-2 gap-10">
      <div>
        <small>Desktop · v0.1.7</small>
        <h2>Get the recorder</h2>
        <p>
          Choose your computer’s operating system. This is Tsenta’s desktop
          interview recorder, separate from the{" "}
          <a
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
            href="https://tsenta.com/mobile"
          >
            mobile app
          </a>
          .
        </p>
        <a
          className="link"
          target="_blank"
          rel="noopener noreferrer"
          href={releases}
        >
          View official GitHub releases <ArrowUpRight />
        </a>
      </div>
      <div className="panel">
        {!platform && (
          <p className="mb-4">
            {detected === "Linux"
              ? "Linux is unsupported."
              : detected === "unknown"
                ? "We couldn’t identify your device."
                : "This device is unsupported."}{" "}
            Use a Mac or Windows x64 computer.
          </p>
        )}
        <div className="flex gap-3">
          {["macOS", "Windows"].map((os) => (
            <button
              key={os}
              aria-pressed={os === platform}
              onClick={() => {
                set(os);
                track("platform_selected", { platform: os });
              }}
            >
              {os === "Windows" ? <Monitor /> : <Laptop />}
              {os}
            </button>
          ))}
        </div>
        {platform === "macOS" && (
          <>
            <h3>Which processor does your Mac have?</h3>
            <div className="flex gap-2">
              {(["Apple Silicon", "Intel"] as const).map((c) => (
                <button
                  key={c}
                  aria-pressed={chip === c}
                  onClick={() => {
                    choose(c);
                    track("platform_selected", {
                      platform,
                      architecture: c === "Intel" ? "x64" : "arm64",
                    });
                  }}
                >
                  {chip === c && <Check />}
                  {c}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm">
              Check Apple menu → About This Mac. M-series chips use Apple
              Silicon.
            </p>
          </>
        )}
        {choice ? (
          <a
            className="cta mt-5"
            target="_blank"
            rel="noopener noreferrer"
            href={releases + "/download/v0.1.7/" + files[choice]}
            onClick={() =>
              track("recorder_download_clicked", {
                platform,
                architecture: choice === "Apple Silicon" ? "arm64" : "x64",
              })
            }
          >
            <Download />
            Download for {platform} · {choice === "Windows" ? "x64" : choice}
          </a>
        ) : (
          <div className="mt-5 text-center text-sm">
            Select {platform ? "a processor" : "an operating system"} to
            download
          </div>
        )}
      </div>
    </section>
  );
}
function Preview() {
  return (
    <figure className="relative grid place-items-center">
      <div className="card">
        <div>
          <div className="flex justify-between items-center">
            <strong>Interview recap</strong>
            <span>Example</span>
          </div>
          <div className="flex items-center justify-between h-20" aria-hidden>
            {Array.from({ length: 82 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    4 + Math.abs(Math.sin(i * 0.14) * Math.cos(i * 0.45)) * 50,
                  background: i < 50 ? "#176354" : "#dadad6",
                }}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-stone-500">
            <time>18:24</time>
            <time>30:12</time>
          </div>
        </div>
        <div className="moment">
          <strong className="flex items-center gap-2">
            <Sparkles color="#196554" />
            Moment to revisit
          </strong>
          <p>
            You explained the challenge clearly. Try closing with the impact
            your work had.
          </p>
        </div>
      </div>
      <figcaption>Illustrative example · Not actual Tsenta output</figcaption>
    </figure>
  );
}
function App() {
  const [platform, set] = useState(
    detected === "Windows" || detected === "macOS" ? detected : "",
  );
  const mac = platform === "macOS";
  const steps = [
    [
      Download,
      "Install the recorder",
      mac
        ? "Open the downloaded .dmg and drag Tsenta into Applications."
        : platform
          ? "Run the downloaded .exe and follow the Windows installer prompts."
          : "Choose your platform above and open the downloaded installer.",
    ],
    [
      Mic,
      "Sign in and set up audio",
      "Sign in with Tsenta. Allow microphone and system audio access when prompted." +
        (mac
          ? " Review permissions in System Settings under Privacy & Security."
          : platform
            ? " Check microphone access in Windows privacy settings."
            : ""),
    ],
    [
      MessageCircle,
      "Ask before recording",
      "Ask everyone for permission. Once you have the necessary consent, start recording in the desktop app.",
    ],
  ] as const;

  useEffect(() => {
    const jump = () =>
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    jump();
    window.addEventListener("hashchange", jump);
    track("recorder_page_viewed");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            track(
              e.target.id === "download"
                ? "download_section_viewed"
                : "setup_guide_viewed",
            );
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    document.querySelectorAll("section").forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", jump);
    };
  }, []);
  return (
    <main>
      <header className="flex items-center justify-between">
        <b className="flex gap-2 items-center">
          <AudioLines size={32} color="#111" />
          Recorder Guide
        </b>
        <nav className="flex items-center gap-8">
          <a href="#setup" className="block">
            How it works
          </a>
          <a href="#download" className="outlineBtn">
            Download <ArrowDown />
          </a>
        </nav>
      </header>
      <article className="grid items-center gap-10">
        <div>
          <small className="flex gap-2 items-center">
            <Monitor />
            Tsenta desktop recorder
          </small>
          <h1>
            Your interview <span>shouldn't be a blur.</span>
          </h1>
          <p>
            Capture important conversations and revisit your interview
            performance afterward.
          </p>
          <div className="flex flex-wrap items-center gap-6 mt-8">
            <a className="cta" href="#download">
              <Download />
              Get the interview recorder
            </a>
            <a className="link" href="#setup">
              How it works <ArrowDown />
            </a>
          </div>
          <div className="mt-5 text-sm text-stone-500">
            Independent guide · macOS and Windows
          </div>
        </div>
        <Preview />
      </article>
      <DownloadPanel platform={platform} set={set} />
      <section id="setup">
        <small>Getting started</small>
        <h2>How it works</h2>
        <div className="grid md:grid-cols-3 gap-8 mt-9">
          {steps.map(([Icon, title, body], i) => (
            <div key={title}>
              <Icon color="#111" size={28} />
              <h3>
                {i + 1}. {title}
              </h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <footer>
        Independent product concept for Tsenta — Not affiliated with or endorsed
        by Tsenta.
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
