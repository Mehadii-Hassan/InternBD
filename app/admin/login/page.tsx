export const dynamic = 'force-dynamic';

import { setCsrfToken, generateCsrfToken } from "@/lib/csrf";
import { AdminLoginForm } from "./AdminLoginForm";

export default async function AdminLoginPage() {
  const csrfToken = generateCsrfToken();
  await setCsrfToken(csrfToken);
  
  return <AdminLoginForm csrfToken={csrfToken} />;
}