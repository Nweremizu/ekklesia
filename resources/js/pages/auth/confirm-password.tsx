import { Head, useForm } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { store } from "@/actions/App/Http/Controllers/Auth/ConfirmPasswordController";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import AuthLayout from "@/layouts/auth-layout";

type ConfirmPasswordFormData = {
    password: string;
};

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } =
        useForm<ConfirmPasswordFormData>({
            password: "",
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => reset("password"),
        });
    };

    return (
        <>
            <Head title="Confirm password" />

            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <p className="text-sm text-muted-foreground text-pretty">
                    Confirm your password to continue with this sensitive
                    action.
                </p>

                <FieldGroup className="gap-4">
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
                                errors={[{ message: errors.password }]}
                            />
                        </FieldContent>
                    </Field>
                </FieldGroup>

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing ? "Confirming..." : "Confirm password"}
                </Button>
            </form>
        </>
    );
}

ConfirmPassword.layout = (page: ReactNode) => (
    <AuthLayout
        title="Security check"
        description="Please verify your password before continuing."
    >
        {page}
    </AuthLayout>
);
