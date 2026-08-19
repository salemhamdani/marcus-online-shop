import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm">
      <AuthForm mode="signup" />
    </div>
  );
}
