"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import AuthLayout from "@/components/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import formStyles from "@/components/AuthForm.module.css";

export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await login(email, password);
        } catch (err) {
            setError((err as Error).message);
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            eyebrow="Welcome back"
            title="Log in to Folio"
            subtitle="Pick up your notebooks right where you left them."
        >
            <form className={formStyles.form} onSubmit={handleSubmit}>
                {error && <div className={formStyles.error}>{error}</div>}

                <div className={formStyles.field}>
                    <label className={formStyles.label} htmlFor="email">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        className={formStyles.input}
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                    />
                </div>

                <div className={formStyles.field}>
                    <label className={formStyles.label} htmlFor="password">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        className={formStyles.input}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </div>

                <button className={formStyles.submit} type="submit" disabled={submitting}>
                    {submitting ? "Logging in…" : "Log in"}
                </button>
            </form>

            <p className={formStyles.switchLine}>
                New to Folio?{" "}
                <Link className={formStyles.switchLink} href="/signup">
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}