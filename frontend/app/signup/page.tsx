"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import AuthLayout from "@/components/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import formStyles from "@/components/AuthForm.module.css";

export default function SignupPage() {
    const { signup } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }

        setSubmitting(true);
        try {
            await signup(name, email, password);
        } catch (err) {
            setError((err as Error).message);
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            eyebrow="Get started"
            title="Create your account"
            subtitle="A home for every notebook you keep — typed or drawn."
        >
            <form className={formStyles.form} onSubmit={handleSubmit}>
                {error && <div className={formStyles.error}>{error}</div>}

                <div className={formStyles.field}>
                    <label className={formStyles.label} htmlFor="name">
                        Name
                    </label>
                    <input
                        id="name"
                        type="text"
                        className={formStyles.input}
                        placeholder="Jordan Lee"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        autoComplete="name"
                    />
                </div>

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
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                        minLength={8}
                    />
                </div>

                <button className={formStyles.submit} type="submit" disabled={submitting}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p className={formStyles.switchLine}>
                Already have an account?{" "}
                <Link className={formStyles.switchLink} href="/login">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    );
}