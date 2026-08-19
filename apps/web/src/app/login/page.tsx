import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <AuthForm mode="login" />
    </div>
  );
}
