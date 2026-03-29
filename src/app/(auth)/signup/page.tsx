import { SignupForm } from "@/components/auth/signup-form";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up - Personal Inventory Keeper',
};

export default function SignupPage() {
  return <SignupForm />;
}
