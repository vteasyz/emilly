import { StorefrontShell } from "@/components/store/storefront-shell";
import { AuthForm } from "@/components/store/auth-form";

export default function RegisterPage() {
  return (
    <StorefrontShell>
      <AuthForm defaultTab="cadastro" />
    </StorefrontShell>
  );
}
