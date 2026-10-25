import { supabase, supabaseAnonKey, supabaseUrl } from "../../api/supabase";

/**
 * Sends a submission confirmation email to the reporter of a newly created
 * report via the Supabase `send-new-report-email` Edge Function (Brevo
 * transactional email).
 *
 * Called right after the report document is committed to Firestore with
 * `status: "Pending"`. The Edge Function reads the report back from Firestore
 * and emails only the reporter (their own `regular_user/{userId}` profile), so
 * only the ids travel from the client — report content cannot be spoofed
 * through this call.
 *
 * Best-effort and non-blocking: failures are swallowed and only logged to the
 * console so they never break or delay the report submission. Resident
 * profiles without an email on file are silently skipped.
 */
export const fireNewReportEmail = ({
  userId,
  reportId,
}: {
  userId: string;
  reportId: string;
}): void => {
  const normalizedUserId = String(userId ?? "").trim();
  const normalizedReportId = String(reportId ?? "").trim();

  if (!normalizedUserId || !normalizedReportId) {
    console.warn("[CreateReportEmail] skipped: missing userId or reportId.");
    return;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    // Checked via the raw config exports — touching `supabase` directly would
    // throw the missing-config proxy error and crash the submit flow.
    console.warn(
      "[CreateReportEmail] skipped: Supabase is not configured in this build.",
    );
    return;
  }

  supabase.functions
    .invoke("send-new-report-email", {
      body: {
        userId: normalizedUserId,
        reportId: normalizedReportId,
        notifyReporter: true,
      },
    })
    .then(({ error }) => {
      if (error) {
        console.warn(
          "[CreateReportEmail] resident notification skipped:",
          error.message || error,
        );
      }
    })
    .catch((error: unknown) => {
      console.warn(
        "[CreateReportEmail] resident notification skipped:",
        error instanceof Error ? error.message : String(error),
      );
    });
};

export default fireNewReportEmail;

