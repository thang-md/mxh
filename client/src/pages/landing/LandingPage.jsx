import { Link } from "react-router-dom";
import { ArrowRight, Bell, Compass, ImagePlus, Zap } from "lucide-react";

import Button from "../../components/ui/Button.jsx";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";

/**
 * LandingPage — public homepage for unauthenticated visitors (STEP 39).
 *
 * A focused introduction with the primary actions and a few feature labels.
 */

const FEATURE_PILLS = [
  { icon: Zap, label: "Real-time feed" },
  { icon: Bell, label: "Live notifications" },
  { icon: ImagePlus, label: "Image sharing" },
  { icon: Compass, label: "Trending discovery" },
];

export default function LandingPage() {
  useDocumentTitle("Kết nối cộng đồng");

  return (
    <div className="pb-4">
      {/* ----- Hero ----- */}
      <section
        aria-labelledby="landing-hero-title"
        className="relative -mx-4 overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 px-6 py-10 ring-1 ring-zinc-800 sm:-mx-6 sm:px-10 sm:py-14"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/10 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-16 size-72 rounded-full bg-amber-500/5 blur-3xl"
        />

        <div className="relative mx-auto max-w-3xl space-y-6 text-center">
          <h1
            id="landing-hero-title"
            className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl"
          >
            Kết nối cộng đồng.
          </h1>

          <p className="text-pretty text-base text-zinc-300 sm:text-lg">
            Chia sẻ cảm nghĩ, kết nối với mọi người và không bỏ lỡ điều gì với
            thông báo thời gian thực.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              as={Link}
              to="/register"
              size="lg"
              variant="primary"
              rightIcon={ArrowRight}
              className="w-full sm:w-auto"
            >
              Create a free account
            </Button>
            <Button
              as={Link}
              to="/login"
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto"
            >
              Sign in
            </Button>
          </div>

          <p className="text-xs text-zinc-400">
            or{" "}
            <Link
              to="/explore"
              className="font-medium text-brand-300 hover:underline"
            >
              start exploring first
            </Link>
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {FEATURE_PILLS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/60 px-3 py-1 text-xs font-medium text-zinc-200 ring-1 ring-zinc-800 backdrop-blur"
              >
                <Icon className="size-3.5 text-brand-400" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

    </div>
  );
}
