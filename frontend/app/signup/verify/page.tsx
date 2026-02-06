import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function VerifyEmailPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-navy to-brand-teal p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl xs:text-3xl font-bold text-brand-navy">
                        Registration Successful!
                    </CardTitle>
                    <CardDescription className="text-base">
                        Please check your email to verify your account before logging in.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg bg-blue-50 p-4 text-sm text-gray-700">
                        <p className="font-medium mb-2">Next Steps:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Check your inbox for a verification email</li>
                            <li>Click the verification link in the email</li>
                            <li>Return here and sign in to your account</li>
                        </ol>
                    </div>

                    <Link href="/login" className="block">
                        <Button className="w-full bg-brand-teal hover:bg-brand-navy">
                            Go to Login
                        </Button>
                    </Link>

                    <p className="text-center text-xs text-gray-500">
                        Didn't receive an email? Check your spam folder or contact support.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
