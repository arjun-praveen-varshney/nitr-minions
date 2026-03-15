import { createClient } from "@/utils/supabase/client";

export type ComplianceAction = 
  | "AUTH_LOGIN"
  | "AUTH_REGISTER"
  | "AUTH_LOGOUT"
  | "PROFILE_UPDATE"
  | "REQUEST_ACCESS"
  | "REQUEST_RECTIFICATION"
  | "REQUEST_ERASURE"
  | "ADMIN_APPROVE_ACCESS"
  | "ADMIN_APPROVE_RECTIFICATION"
  | "ADMIN_APPROVE_ERASURE"
  | "ADMIN_REJECT_ACCESS"
  | "ADMIN_REJECT_RECTIFICATION"
  | "ADMIN_REJECT_ERASURE"
  | "DB_CONNECT_ATTEMPT"
  | "DB_CONNECT_SUCCESS"
  | "DB_CONNECT_FAILURE"
  | "FILE_UPLOAD"
  | "REPORT_GENERATED";

interface LogParams {
  action: ComplianceAction;
  target_org?: string;
  purpose?: string;
  ref_id?: string;
  details?: any;
}

/**
 * Generates a SHA-256 hash of a string for immutability verification.
 */
async function generateHash(input: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Global utility to log all DPDP compliance actions to Supabase.
 */
export async function logComplianceAction({
  action,
  target_org,
  purpose,
  ref_id,
  details
}: LogParams) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    console.warn("Compliance Logger: No authenticated user found for action:", action);
    // For registration, we might not have a user yet in auth.getUser() if session isn't active
    // But usually logComplianceAction is called after authData.user is available
  }

  const actor_id = user?.id;
  const timestamp = new Date().toISOString();
  
  // Create a string representation for hashing to ensure immutability
  const rawContent = `${timestamp}|${actor_id || 'SYSTEM'}|${action}|${target_org || 'N/A'}|${ref_id || 'N/A'}|${JSON.stringify(details || {})}`;
  const hash = await generateHash(rawContent);

  try {
    // Verify actor exists in public.users to avoid FK violations
    if (actor_id) {
      const { data: profile } = await supabase
        .from("users")
        .select("id")
        .eq("id", actor_id)
        .single();
      
      if (!profile) {
        console.warn(`Compliance Logger: Actor ${actor_id} not found in public.users table. Action will be logged with actor_id: null.`);
      }
    }

    const { error } = await supabase.from("compliance_logs").insert([{
      actor_id: actor_id,
      action,
      target_org,
      purpose,
      ref_id,
      details,
      created_at: timestamp,
      hash
    }]);

    if (error) {
      console.error("Compliance Logger DB Error:", error);
      // Optional: notify user if in dev
      if (process.env.NODE_ENV === 'development') {
        console.warn(`DPDP Compliance Log Failed: ${error.message}. Ensure compliance_logs table has 'hash' and 'details' columns.`);
      }
    } else {
      console.log(`Compliance Log Success: ${action} [${ref_id || 'N/A'}]`);
    }
  } catch (err) {
    console.error("Compliance Logger critical failure:", err);
  }
}
