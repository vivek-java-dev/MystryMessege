import { NextResponse, NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
export { default } from "next-auth/middleware"
 
export async function middleware(request: NextRequest) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
    const url = request.nextUrl

    // Allow access to verification page even for authenticated users
    if (url.pathname.startsWith('/verify')) {
        return NextResponse.next()
    }

    if (token && (
        url.pathname.startsWith('/sign-in') ||
        url.pathname.startsWith('/sign-up') ||
        url.pathname.startsWith('/verify') 

    ))
    {
          return NextResponse.redirect(new URL('/', request.url))

    }

}
 
export const config = {
  matcher: ['/sign-in','/sign-up', '/', '/dashboard:path*','/verify:path*'],
}  