import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  Brain,
  CalendarClock,
  Check,
  Clock,
  FlaskConical,
  HeartPulse,
  Home,
  Image as ImageIcon,
  Info,
  Mail,
  MapPin,
  Menu,
  Phone,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { AppointmentForm } from "@/components/appointment-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  heartNerveServices,
  packages,
  pathologyCategories,
  radiologyServices,
} from "@/lib/center-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Varad Diagnostic Center | Shirur" },
      {
        name: "description",
        content:
          "Diagnostic imaging, heart & nerve studies, pathology tests, home blood sample collection, and preventive health checkup packages at Varad Diagnostic Center, Shirur.",
      },
      { property: "og:title", content: "Varad Diagnostic Center | Shirur" },
      {
        property: "og:description",
        content:
          "Trusted radiology, pathology, cardiac diagnostics and preventive health packages in Shirur, Maharashtra.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HomePage,
});

type RadiologyService = (typeof radiologyServices)[number];

const heartNerveIcons = [HeartPulse, Activity, Brain, Stethoscope] as const;

const heartNerveServiceMap: Record<string, string> = {
  "ECG — Electrocardiogram": "ECG",
  "2D Echo — Echocardiography": "2D Echo",
  "EEG — Electroencephalography": "EEG",
  "NCV — Nerve Conduction Study": "NCV",
};

const navLinks = [
  { href: "#radiology", label: "Imaging" },
  { href: "#cardiac-neuro", label: "Heart & Nerve" },
  { href: "#pathology", label: "Pathology" },
  { href: "#packages", label: "Packages" },
  { href: "#contact", label: "Contact" },
] as const;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function HomePage() {
  const [selectedService, setSelectedService] = useState<string>("General enquiry");
  const [activeRadiology, setActiveRadiology] = useState<RadiologyService | null>(null);
  const [packageFilter, setPackageFilter] = useState<"All" | "Base" | "Add-On">("All");
  const [testSearch, setTestSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleEnquire = (service: string) => {
    setSelectedService(service);
    setActiveRadiology(null);
    const el = document.getElementById("enquiry");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const filteredPackages = useMemo(() => {
    if (packageFilter === "All") return packages;
    return packages.filter((pkg) => pkg.type === packageFilter);
  }, [packageFilter]);

  const filteredPathology = useMemo(() => {
    const query = testSearch.trim().toLowerCase();
    return pathologyCategories
      .filter((cat) => selectedCategory === "All" || cat.title === selectedCategory)
      .map((cat) => {
        if (!query) return cat;
        const catMatches = cat.title.toLowerCase().includes(query);
        const matchingTests = catMatches
          ? cat.tests
          : cat.tests.filter((test) => test.toLowerCase().includes(query));
        return { ...cat, tests: matchingTests };
      })
      .filter((cat) => cat.tests.length > 0);
  }, [selectedCategory, testSearch]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt="Varad Diagnostic Center logo"
              className="h-9 w-9 shrink-0 rounded-xl shadow-xs"
            />
            <div className="leading-tight">
              <p className="font-display text-sm font-bold tracking-tight text-foreground sm:text-base">
                Varad Diagnostic Center
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">Shirur, Maharashtra</p>
            </div>
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              to="/admin"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Staff Login
            </Link>
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => handleEnquire("General enquiry")}
            >
              Book Enquiry
              <ArrowRight className="size-4" />
            </Button>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-card px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/admin"
                className="rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
                onClick={() => setMobileMenuOpen(false)}
              >
                Staff Login
              </Link>
              <Button
                className="mt-1 w-full bg-primary text-primary-foreground"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleEnquire("General enquiry");
                }}
              >
                Book Enquiry
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-br from-secondary/80 via-background to-accent/40">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-8 lg:px-8">
            <div className="relative z-10 lg:col-span-6">
              <Badge
                variant="secondary"
                className="mb-5 inline-flex items-center gap-1.5 border border-primary/20 bg-card/85 px-3 py-1 text-xs font-semibold text-primary shadow-2xs"
              >
                <ShieldCheck className="size-3.5 text-teal" />
                Diagnostic Care in Shirur, Maharashtra
              </Badge>
              <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-5xl">
                Accurate diagnostics for confident health decisions
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                From advanced radiology scans and cardiac evaluations to routine pathology tests and
                preventive health packages — enquire online and our team will confirm your slot.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  className="bg-primary px-6 text-primary-foreground shadow-sm hover:bg-primary/90"
                  onClick={() => handleEnquire("General enquiry")}
                >
                  Request an Appointment
                  <ArrowRight className="size-4" />
                </Button>
                <Button size="lg" variant="outline" className="bg-card" asChild>
                  <a href="#packages">View Health Packages</a>
                </Button>
              </div>

              <div className="mt-9 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { icon: ScanLine, label: "7 Imaging Scans" },
                  { icon: FlaskConical, label: "8 Test Categories" },
                  { icon: Home, label: "Home Sample Pickup" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-xl border border-border/80 bg-card/80 px-3 py-2.5 text-xs font-semibold text-foreground shadow-2xs"
                  >
                    <item.icon className="size-4 shrink-0 text-primary" />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl shadow-primary/10">
                <img
                  src="/diagnostic-care-illustration.webp"
                  alt="Modern MRI and diagnostic imaging suite"
                  className="aspect-[16/11] w-full object-cover object-right"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-card/95 px-5 py-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <Sparkles className="size-3.5 text-teal" />
                    Radiology · Pathology · Cardiac &amp; Neuro
                  </span>
                  <span>Online enquiry · Callback confirmation</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Radiology & Imaging */}
        <section id="radiology" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal">
                Radiology &amp; Imaging
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Diagnostic scans &amp; imaging
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Select any imaging service to view common uses and preparation notes before sending
                an appointment enquiry.
              </p>
            </div>
            <Button variant="outline" asChild className="w-fit shrink-0">
              <a href="#enquiry">Ask about a scan</a>
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {radiologyServices.map((service) => (
              <article
                key={service.title}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <ScanLine className="size-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {service.uses.slice(0, 3).map((use) => (
                    <span
                      key={use}
                      className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground"
                    >
                      {use}
                    </span>
                  ))}
                  {service.uses.length > 3 && (
                    <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      +{service.uses.length - 3} more
                    </span>
                  )}
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-border/70 pt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 justify-center text-foreground"
                    onClick={() => setActiveRadiology(service)}
                  >
                    Details
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => handleEnquire(service.title)}
                  >
                    Enquire
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Heart & Nerve Diagnostics */}
        <section
          id="cardiac-neuro"
          className="border-y border-border/70 bg-secondary/40 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-teal">
                Cardiac &amp; Neurology
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Heart &amp; nerve evaluations
              </h2>
              <p className="mt-3 text-muted-foreground">
                Non-invasive heart rhythm, ultrasound, brain activity, and nerve conduction studies
                to support your doctor&apos;s evaluation.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {heartNerveServices.map((service, idx) => {
                const Icon = heartNerveIcons[idx] ?? HeartPulse;
                const enquiryKey = heartNerveServiceMap[service.title] ?? "General enquiry";
                return (
                  <article
                    key={service.title}
                    className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-2xs"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-foreground">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {service.summary}
                    </p>
                    <ul className="mt-4 flex-1 space-y-1.5 text-xs text-muted-foreground">
                      {service.uses.map((use) => (
                        <li key={use} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-teal" />
                          <span>{use}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-5 w-full"
                      onClick={() => handleEnquire(enquiryKey)}
                    >
                      Enquire for {enquiryKey}
                    </Button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pathology & Blood Tests */}
        <section id="pathology" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal">Pathology Lab</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Blood tests &amp; lab directory
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Search routine blood counts, diabetes panels, thyroid/liver/kidney profiles, cardiac
                markers, and more.
              </p>
            </div>

            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                aria-label="Search pathology tests"
                placeholder="Search e.g. CBC, HbA1c, Thyroid..."
                value={testSearch}
                onChange={(e) => setTestSearch(e.currentTarget.value)}
                className="h-11 w-full rounded-xl border border-input bg-card pr-4 pl-10 text-sm text-foreground shadow-2xs focus:border-ring focus:ring-2 focus:ring-ring/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Home Blood Collection Callout */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal/30 bg-accent/60 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal text-teal-foreground shadow-xs">
                <Home className="size-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  Home blood sample collection available
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prefer testing from home? Send a request and the center will confirm coverage
                  areas, fasting instructions, and morning slot availability.
                </p>
              </div>
            </div>
            <Button
              className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => handleEnquire("Home blood sample collection")}
            >
              Request Home Collection
            </Button>
          </div>

          {/* Category filter pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {["All", ...pathologyCategories.map((c) => c.title)].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === category
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredPathology.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
              <p className="font-medium text-foreground">
                No tests match &ldquo;{testSearch}&rdquo;
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another keyword or send a general blood test enquiry.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setTestSearch("");
                  setSelectedCategory("All");
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {filteredPathology.map((category) => (
                <div
                  key={category.title}
                  className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <FlaskConical className="size-4 text-primary" />
                    <h3 className="font-display text-sm font-bold text-foreground">
                      {category.title}
                    </h3>
                  </div>
                  <ul className="mt-3.5 flex-1 space-y-2 text-sm text-muted-foreground">
                    {category.tests.map((test) => (
                      <li key={test} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                        <span>{test}</span>
                      </li>
                    ))}
                  </ul>
                  {"note" in category && category.note && (
                    <p className="mt-4 flex items-start gap-1.5 rounded-lg bg-muted p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                      <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <span>{category.note}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Preventive Health Packages */}
        <section id="packages" className="border-y border-border/70 bg-secondary/40 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal">
                  Preventive Care
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Health checkup packages
                </h2>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                  Comprehensive base checkups and focused add-on screenings tailored for men, women,
                  senior citizens, cardiac care, and diabetes monitoring.
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-2xs">
                {(["All", "Base", "Add-On"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPackageFilter(tab)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                      packageFilter === tab
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab === "All" ? "All (9)" : tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredPackages.map((pkg) => {
                const savingsPct = Math.round(((pkg.mrp - pkg.offer) / pkg.mrp) * 100);
                return (
                  <article
                    key={pkg.name}
                    className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={pkg.type === "Base" ? "default" : "secondary"}
                        className={
                          pkg.type === "Base"
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-accent-foreground"
                        }
                      >
                        {pkg.type} Package
                      </Badge>
                      <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
                        Save {savingsPct}%
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-bold leading-snug text-foreground">
                      {pkg.name}
                    </h3>

                    <div className="mt-3 flex items-baseline gap-2.5">
                      <span className="font-display text-2xl font-extrabold text-primary">
                        {formatINR(pkg.offer)}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        MRP {formatINR(pkg.mrp)}
                      </span>
                    </div>

                    <ul className="mt-5 flex-1 space-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                      {pkg.inclusions.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-teal" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {"cancerMarkers" in pkg && pkg.cancerMarkers && (
                      <p className="mt-4 rounded-lg bg-muted p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                        Cancer marker tests should be taken only when advised by your treating
                        doctor.
                      </p>
                    )}

                    <Button
                      className="mt-6 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => handleEnquire(pkg.name)}
                    >
                      Enquire about package
                      <ArrowRight className="size-4" />
                    </Button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Appointment Enquiry Section */}
        <section id="enquiry" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-teal">
                Appointment Enquiry
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Request a callback or preferred slot
              </h2>
              <p className="mt-3 text-muted-foreground">
                Share the test or package you need. Submitting this form sends an enquiry only — our
                reception desk will contact you to confirm availability and preparation guidance.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    icon: CalendarClock,
                    title: "Choose your preferred date",
                    desc: "Select today or an upcoming date (IST). Exact scan timings are confirmed by phone.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Keep medical details private",
                    desc: "Please only share contact details and the requested test name in this online form.",
                  },
                  {
                    icon: Clock,
                    title: "Quick confirmation workflow",
                    desc: "Enquiries are logged securely for the Varad Diagnostic Center desk to review.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <item.icon className="size-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg shadow-primary/5 sm:p-8 lg:col-span-7">
              <AppointmentForm initialService={selectedService} />
            </div>
          </div>
        </section>

        {/* Contact, Location, Hours & Gallery Placeholders */}
        <section id="contact" className="border-t border-border/70 bg-secondary/40 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal">
                  Visit &amp; Contact
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
                  Center details (placeholder)
                </h2>
              </div>
              <Badge variant="outline" className="w-fit border-primary/30 bg-card text-primary">
                To be updated with verified center info
              </Badge>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: MapPin,
                  title: "Address",
                  line1: "[Street Address Placeholder]",
                  line2: "Shirur, Dist. Pune, Maharashtra – [PIN]",
                },
                {
                  icon: Phone,
                  title: "Phone / WhatsApp",
                  line1: "[+91 XXXXX XXXXX]",
                  line2: "Verified reception number pending",
                },
                {
                  icon: Mail,
                  title: "Email",
                  line1: "[contact@example.com]",
                  line2: "Verified email address pending",
                },
                {
                  icon: Clock,
                  title: "Opening Hours",
                  line1: "Mon–Sat: [HH:MM AM – HH:MM PM]",
                  line2: "Sunday: [Hours / By appointment]",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-dashed border-border bg-card p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                    <card.icon className="size-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-foreground">{card.title}</h3>
                  <p className="mt-1 text-sm font-medium text-foreground/80">{card.line1}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{card.line2}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
                <MapPin className="size-8 text-primary/60" />
                <p className="mt-3 font-display text-sm font-bold text-foreground">
                  Google Maps Embed Placeholder
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Replace this box with the verified Google Maps pin for Varad Diagnostic Center,
                  Shirur once supplied.
                </p>
              </div>
              <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
                <ImageIcon className="size-8 text-teal/80" />
                <p className="mt-3 font-display text-sm font-bold text-foreground">
                  Center Gallery Placeholder
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Add verified photos of reception, waiting area, ultrasound/X-ray/CT/MRI suites,
                  and pathology lab when ready.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <p className="font-display text-sm font-bold text-foreground">
                Varad Diagnostic Center
              </p>
              <p className="text-xs text-muted-foreground">
                Informational &amp; appointment enquiry portal · Shirur, Maharashtra
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
            <a href="#radiology" className="hover:text-primary">
              Imaging
            </a>
            <a href="#pathology" className="hover:text-primary">
              Pathology
            </a>
            <a href="#packages" className="hover:text-primary">
              Packages
            </a>
            <a href="#enquiry" className="hover:text-primary">
              Enquiry
            </a>
            <Link to="/admin" className="hover:text-primary">
              Staff Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Radiology Detail Dialog */}
      <Dialog
        open={activeRadiology !== null}
        onOpenChange={(open) => {
          if (!open) setActiveRadiology(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {activeRadiology && (
            <>
              <DialogHeader>
                <p className="text-xs font-bold uppercase tracking-wider text-teal">
                  {activeRadiology.group}
                </p>
                <DialogTitle className="font-display text-2xl">{activeRadiology.title}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {activeRadiology.detail}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Common uses
                </h4>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeRadiology.uses.map((use) => (
                    <li key={use} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-teal" />
                      <span>{use}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {"note" in activeRadiology && activeRadiology.note && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-primary/20 bg-secondary/70 p-3.5 text-xs leading-relaxed text-foreground">
                  <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{activeRadiology.note}</span>
                </div>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActiveRadiology(null)}>
                  Close
                </Button>
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => handleEnquire(activeRadiology.title)}
                >
                  Enquire for this scan
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
