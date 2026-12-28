import { StorefrontShell } from "@/components/store/storefront-shell";
import { AuthForm } from "@/components/store/auth-form";

export default function LoginPage() {
  return (
    <StorefrontShell>
      <AuthForm defaultTab="login" />
    </StorefrontShell>
  );
}
