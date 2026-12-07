export const dynamic = 'force-dynamic';

import { generateCsrfToken } from "@/lib/csrf";
import { AdminLoginForm } from "./AdminLoginForm";

export default async function AdminLoginPage() {
  const csrfToken = generateCsrfToken();
  return <AdminLoginForm csrfToken={csrfToken} />;
}
