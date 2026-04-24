import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";

import { show as forgotPassword } from "@/actions/App/Http/Controllers/Auth/ForgotPasswordController";
import { store } from "@/actions/App/Http/Controllers/Auth/LoginController";
import { Button } from "@/components/ui/button";
import { Checkbox } from '@/components/ui/checkbox';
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
import { register } from "@/routes";

type LoginFormData = {
    email: string;
    password: string;
    remember: boolean;
};

export default function Login() {
    const { data, setData, post, processing, errors, reset } =
        useForm<LoginFormData>({
            email: "",
            password: "",
            remember: false,
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => {
                reset("password");
            },
        });
    };

    return (
        <>
            <Head title="Sign in" />

            <form onSubmit={submit} className="flex flex-col gap-6">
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
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <FieldContent>
                            <PasswordInput
                                id="password"
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(event) =>
                                    setData("password", event.target.value)
                                }
                                disabled={processing}
                                aria-invalid={!!errors.password}
                                required
                            />
                            <FieldError
                                errors={[
                                    { message: errors.password },
                                    { message: errors.email },
                                ]}
                            />
                        </FieldContent>
                    </Field>
                </FieldGroup>

                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Checkbox
                        checked={data.remember}
                        onCheckedChange={(checked) =>
                            setData("remember", checked)
                        }
                        // onChange={(event) =>
                        //     setData("remember", event.currentTarget.checked)
                        // }
                        className="size-4 rounded border-input bg-background"
                        disabled={processing}
                    />
                    Remember me on this device
                </label>

                <p className="text-right text-sm text-muted-foreground">
                    <Link
                        href={forgotPassword.url()}
                        className="font-medium text-primary"
                    >
                        Forgot your password?
                    </Link>
                </p>

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing ? "Signing in..." : "Sign in"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Need an account?{" "}
                    <Link
                        href={register()}
                        className="font-medium text-primary"
                    >
                        Create one
                    </Link>
                </p>
            </form>
        </>
    );
}

Login.layout = (page: ReactNode) => (
    <AuthLayout
        title="Welcome back"
        description="Sign in to continue to your church workspace."
    >
        {page}
    </AuthLayout>
);
