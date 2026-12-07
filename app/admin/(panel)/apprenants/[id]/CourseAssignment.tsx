"use client";

import { useEffect, useState, type FormEvent } from "react";
import { actionButton, Feedback, field, request } from "../candidate-ui";

type Registration = { id: string; course_id: string | null; course: string; status: string };
type Course = { id: string; title: string; level: string; start_date: string | null };
const endpoint = "/api/admin/espace-candidat/affectation";

export default function CourseAssignment({ candidateId }: { candidateId: string }) {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [registrationId, setRegistrationId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    request(`${endpoint}?candidateId=${encodeURIComponent(candidateId)}`, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setCourses(data.courses);
        setRegistrations(data.registrations);
        setRegistrationId(data.registrations.length === 1 ? data.registrations[0].id : "");
        setLoaded(true);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Chargement impossible.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [candidateId, revision]);

  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !loaded || !courseId || (registrations.length > 0 && !registrationId)) return;
    const previous = registrations.find((registration) => registration.id === registrationId);
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const { registration } = await request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId, courseId, registrationId, expected: previous }),
      });
      setRegistrations((current) => previous
        ? current.map((row) => row.id === registration.id ? registration : row)
        : [...current, registration]);
      setRegistrationId(registration.id);
      setCourseId("");
      setSuccess(`Le candidat a bien été affecté au cours « ${registration.course} ».`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Affectation impossible.");
    } finally {
      setSaving(false);
    }
  }

  const currentRegistration = registrations.find((row) => row.id === registrationId);

  return (
    <div className="space-y-4">
      <Feedback error={error} success={success} />
      {loading && <p role="status" className="text-sm">Chargement des cours…</p>}
      {loaded && (
        <form onSubmit={assign} className="space-y-4">
          {registrations.length > 1 && (
            <label className="block text-sm font-bold">Inscription à modifier
              <select className={field} value={registrationId} required disabled={saving} onChange={(event) => setRegistrationId(event.target.value)}>
                <option value="">Sélectionner une inscription</option>
                {registrations.map((row) => <option key={row.id} value={row.id}>{row.course || "Sans cours"} · {row.status} · {row.id.slice(0, 8)}</option>)}
              </select>
            </label>
          )}
          {currentRegistration && <p className="text-sm">Inscription actuelle <strong>{currentRegistration.course || "Sans cours"}</strong></p>}
          {registrations.length === 0 && <p className="text-sm text-[#686158]">L’affectation créera une inscription confirmée avec les coordonnées du candidat.</p>}
          <label className="block text-sm font-bold">Cours
            <select className={field} value={courseId} required disabled={saving} onChange={(event) => setCourseId(event.target.value)}>
              <option value="">{courses.length ? "Sélectionner un cours" : "Aucun cours disponible"}</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title || `Allemand ${course.level}`}{course.start_date ? ` · ${course.start_date}` : ""}
                </option>
              ))}
            </select>
          </label>
          <button className={actionButton} disabled={saving || !courseId || (registrations.length > 0 && !registrationId)}>
            {saving ? "Affectation…" : "Affecter au cours"}
          </button>
        </form>
      )}
      {error && <button type="button" className="text-sm font-bold text-[#9f1118] underline" disabled={loading || saving}
        onClick={() => { setLoaded(false); setLoading(true); setError(""); setRevision((value) => value + 1); }}>
        Recharger les affectations
      </button>}
    </div>
  );
}
