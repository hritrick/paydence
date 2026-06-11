import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

function buildRedirectUrl(request: Request, nextPath: string) {
    const url = new URL(request.url)
    const forwardedHost = request.headers.get('x-forwarded-host')
    const isLocalEnv = process.env.NODE_ENV === 'development'

    if (isLocalEnv) {
        return `${url.origin}${nextPath}`
    }

    if (forwardedHost) {
        return `https://${forwardedHost}${nextPath}`
    }

    return `${url.origin}${nextPath}`
}

export async function GET(request: Request) {
    const url = new URL(request.url)
    const searchParams = url.searchParams
    const code = searchParams.get('code')
    const accessToken = searchParams.get('access_token')
    const refreshToken = searchParams.get('refresh_token')
    const next = searchParams.get('next') ?? '/dashboard'
    const redirectPath = `${next}`

    if (code || (accessToken && refreshToken)) {
        const supabase = await createClient()
        let result

        if (code) {
            result = await supabase.auth.exchangeCodeForSession(code)
        } else {
            result = await supabase.auth.setSession({
                access_token: accessToken!,
                refresh_token: refreshToken!,
            })
        }

        if (!result.error) {
            return NextResponse.redirect(buildRedirectUrl(request, redirectPath))
        }
    }

    return NextResponse.redirect(`${url.origin}/login?error=auth_callback_error`)
}
