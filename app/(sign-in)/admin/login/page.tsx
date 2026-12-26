import { connection } from "next/server";
import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in | MARK2",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  // The admin CSP nonce is generated separately for each request.
  await connection();
  return <LoginForm />;
}
