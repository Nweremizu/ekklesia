import { Head, Link, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";

import { store } from "@/actions/App/Http/Controllers/Auth/NewPasswordController";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import AuthLayout from "@/layouts/auth-layout";
// @ts-ignore
import { login } from "@/routes";

type ResetPasswordProps = {
    token: string;
    email: string;
};

type ResetPasswordFormData = {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
};

export default function ResetPassword() {
    const { token, email } = usePage<ResetPasswordProps>().props;

    const { data, setData, post, processing, errors, reset } =
        useForm<ResetPasswordFormData>({
            token,
            email,
            password: "",
            password_confirmation: "",
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => reset("password", "password_confirmation"),
        });
    };

    return (
        <>
            <Head title="Reset password" />

            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <FieldGroup className="gap-4">
                    <Field>
                        <FieldLabel htmlFor="email">Email address</FieldLabel>
                        <FieldContent>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData("email", event.target.value)
                                }
                                placeholder="you@yourchurch.org"
                                disabled={processing}
                                aria-invalid={!!errors.email}
                                required
                            />
                            <FieldError errors={[{ message: errors.email }]} />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password">New password</FieldLabel>
                        <FieldContent>
                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(event) =>
                                    setData("password", event.target.value)
                                }
                                disabled={processing}
                                aria-invalid={!!errors.password}
                                required
                            />
                            <FieldError
                                errors={[{ message: errors.password }]}
                            />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password_confirmation">
                            Confirm new password
                        </FieldLabel>
                        <FieldContent>
                            <PasswordInput
                                id="password_confirmation"
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(event) =>
                                    setData(
                                        "password_confirmation",
                                        event.target.value,
                                    )
                                }
                                disabled={processing}
                                aria-invalid={!!errors.password_confirmation}
                                required
                            />
                            <FieldError
                                errors={[
                                    { message: errors.password_confirmation },
                                ]}
                            />
                        </FieldContent>
                    </Field>
                </FieldGroup>

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing ? "Resetting password..." : "Reset password"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Back to{" "}
                    <Link href={login()} className="font-medium text-primary">
                        sign in
                    </Link>
                </p>
            </form>
        </>
    );
}

ResetPassword.layout = (page: ReactNode) => (
    <AuthLayout
        title="Set a new password"
        description="Choose a strong password for your account."
    >
        {page}
    </AuthLayout>
);
