import type { Session } from "@supabase/supabase-js";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Download,
  Loader2,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { enquiryServices } from "@/lib/center-data";
import { formatDateIST, formatDateTimeIST, getTodayIST } from "@/lib/date-utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Appointment Enquiries Admin | Varad Diagnostic Center" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type AppointmentRow = Tables<"appointment_requests">;

function escapeCsvCell(value: string | null): string {
  const safe = (value ?? "").replace(/\r?\n/g, " ");
  return `"${safe.replace(/"/g, '""')}"`;
}

function AdminPage() {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState<AppointmentRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoadingRows(true);
    setLoadError(null);
    try {
      const { data, error } = await supabase
        .from("appointment_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        if (error.code === "42501") {
          setLoadError(
            "Access denied by database permissions (RLS). Ensure this user's UUID is listed in public.admin_users — see docs/DATABASE_SETUP.md.",
          );
        } else {
          setLoadError(`Could not load enquiries: ${error.message}`);
        }
        setRows([]);
        return;
      }

      setRows(data ?? []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Failed to load enquiries.");
    } finally {
      setLoadingRows(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let subscription: { unsubscribe: () => void } | undefined;

    try {
      supabase.auth
        .getSession()
        .then(({ data, error }) => {
          if (!mounted) return;
          if (error) {
            setConfigError(error.message);
          } else {
            setSession(data.session);
          }
          setAuthReady(true);
        })
        .catch((err: unknown) => {
          if (!mounted) return;
          setConfigError(
            err instanceof Error
              ? err.message
              : "Supabase is not configured. Check your .env file.",
          );
          setAuthReady(true);
        });

      const listener = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);
      });
      subscription = listener.data.subscription;
    } catch (err: unknown) {
      if (mounted) {
        setConfigError(
          err instanceof Error ? err.message : "Supabase is not configured. Check your .env file.",
        );
        setAuthReady(true);
      }
    }

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      void loadAppointments();
    } else {
      setRows([]);
      setLoadError(null);
    }
  }, [session, loadAppointments]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setPassword("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("appointment_requests")
        .delete()
        .eq("id", deleteTarget.id);

      if (error) {
        setLoadError(`Could not delete enquiry: ${error.message}`);
        return;
      }
      setRows((current) => current.filter((row) => row.id !== deleteTarget.id));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (serviceFilter !== "All" && row.requested_service !== serviceFilter) return false;
      if (!q) return true;
      return (
        row.patient_name.toLowerCase().includes(q) ||
        row.mobile_number.toLowerCase().includes(q) ||
        (row.email_address ?? "").toLowerCase().includes(q) ||
        row.requested_service.toLowerCase().includes(q) ||
        (row.message ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery, serviceFilter]);

  const stats = useMemo(() => {
    const today = getTodayIST();
    const upcoming = rows.filter((r) => r.preferred_date && r.preferred_date >= today).length;
    const withDate = rows.filter((r) => Boolean(r.preferred_date)).length;
    const services = new Set(rows.map((r) => r.requested_service)).size;
    return { total: rows.length, upcoming, withDate, services };
  }, [rows]);

  const exportCsv = () => {
    const header = [
      "Submitted At (IST)",
      "Patient Name",
      "Mobile Number",
      "Email Address",
      "Requested Service",
      "Preferred Date",
      "Message",
    ];
    const csvLines = [
      header.map((c) => escapeCsvCell(c)).join(","),
      ...filteredRows.map((row) =>
        [
          formatDateTimeIST(row.created_at),
          row.patient_name,
          row.mobile_number,
          row.email_address,
          row.requested_service,
          row.preferred_date,
          row.message,
        ]
          .map((cell) => escapeCsvCell(cell))
          .join(","),
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `appointment-enquiries-${getTodayIST()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Back to website"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="font-display text-base font-bold text-foreground">
                Appointment Enquiries
              </h1>
              <p className="text-xs text-muted-foreground">Varad Diagnostic Center · Staff Admin</p>
            </div>
          </div>

          {session && (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {session.user.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="size-4" />
                Sign out
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {!authReady ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" />
            Checking session…
          </div>
        ) : configError ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-card p-8 shadow-sm">
            <div className="flex items-start gap-3 text-destructive">
              <AlertCircle className="mt-0.5 size-5 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold">Database connection required</h2>
                <p className="mt-1 text-sm">{configError}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{" "}
                  in <code>.env</code> and run <code>docs/supabase-setup.sql</code> in your Supabase
                  project. See <code>docs/DATABASE_SETUP.md</code> for setup steps.
                </p>
              </div>
            </div>
          </div>
        ) : !session ? (
          <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <ShieldCheck className="size-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-foreground">Staff sign in</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in with an approved Supabase admin account to view and manage appointment
              enquiries.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
              <div className="field">
                <label htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.currentTarget.value)}
                  placeholder="admin@your-center.com"
                />
              </div>
              <div className="field">
                <label htmlFor="admin-password">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.currentTarget.value)}
                />
              </div>

              {authError && (
                <div className="form-message form-message-error" role="alert">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={authBusy}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {authBusy ? "Signing in…" : "Sign in"}
              </Button>
            </form>

            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              First time setting up your database? Follow <code>docs/DATABASE_SETUP.md</code> to run{" "}
              <code>docs/supabase-setup.sql</code> and add your user UUID to{" "}
              <code>public.admin_users</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total Enquiries", value: stats.total },
                { label: "Upcoming Preferred Dates", value: stats.upcoming },
                { label: "With Preferred Date", value: stats.withDate },
                { label: "Distinct Services", value: stats.services },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-border bg-card p-5">
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold text-foreground">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    aria-label="Search enquiries"
                    placeholder="Search name, mobile, email, or note…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.currentTarget.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm focus:border-ring focus:ring-2 focus:ring-ring/20 focus:outline-none"
                  />
                </div>
                <select
                  aria-label="Filter by service"
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.currentTarget.value)}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="All">All services</option>
                  {enquiryServices.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadAppointments()}
                  disabled={loadingRows}
                >
                  <RefreshCw className={`size-4 ${loadingRows ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportCsv}
                  disabled={filteredRows.length === 0}
                >
                  <Download className="size-4" />
                  Export CSV
                </Button>
              </div>
            </div>

            {loadError && (
              <div className="form-message form-message-error" role="alert">
                <AlertCircle className="mt-0.5 size-5 shrink-0" />
                <span>{loadError}</span>
              </div>
            )}

            {/* Table / list */}
            {loadingRows ? (
              <div className="flex items-center justify-center rounded-2xl border border-border bg-card py-20 text-muted-foreground">
                <Loader2 className="mr-2 size-5 animate-spin" />
                Loading enquiries…
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
                <p className="font-display text-base font-bold text-foreground">
                  No appointment enquiries found
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {rows.length === 0
                    ? "New submissions from the website enquiry form will appear here."
                    : "Try clearing your search or service filter."}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">Patient</th>
                        <th className="px-5 py-3.5 font-semibold">Contact</th>
                        <th className="px-5 py-3.5 font-semibold">Service</th>
                        <th className="px-5 py-3.5 font-semibold">Preferred Date</th>
                        <th className="px-5 py-3.5 font-semibold">Submitted (IST)</th>
                        <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/80">
                      {filteredRows.map((row) => (
                        <tr key={row.id} className="align-top hover:bg-muted/30">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-foreground">{row.patient_name}</p>
                            {row.message && (
                              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                                {row.message}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-foreground">
                            <p className="flex items-center gap-1.5 font-medium text-foreground">
                              <Phone className="size-3.5 text-primary" />
                              <a href={`tel:${row.mobile_number}`} className="hover:underline">
                                {row.mobile_number}
                              </a>
                            </p>
                            {row.email_address && (
                              <p className="mt-1 flex items-center gap-1.5">
                                <Mail className="size-3.5" />
                                <a href={`mailto:${row.email_address}`} className="hover:underline">
                                  {row.email_address}
                                </a>
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <Badge variant="secondary" className="bg-secondary text-foreground">
                              {row.requested_service}
                            </Badge>
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-foreground">
                            {row.preferred_date ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                <Calendar className="size-3.5 text-teal" />
                                {formatDateIST(row.preferred_date)}
                              </span>
                            ) : (
                              "Not specified"
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-foreground">
                            {formatDateTimeIST(row.created_at)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete enquiry from ${row.patient_name}`}
                              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleteTarget(row)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete appointment enquiry?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the enquiry from{" "}
              <strong>{deleteTarget?.patient_name}</strong> ({deleteTarget?.requested_service}).
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={() => void handleDeleteConfirm()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting…" : "Delete enquiry"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
