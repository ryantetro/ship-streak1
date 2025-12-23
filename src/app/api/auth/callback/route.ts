import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");

    if (code) {
        try {
            // Create a server-side Supabase client for auth
            const supabase = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
            );

            // Exchange code for session
            const { data, error } = await supabase.auth.exchangeCodeForSession(code);

            if (error) {
                console.error("Session exchange error:", error);
                return NextResponse.redirect(new URL("/?error=auth_failed", requestUrl.origin));
            }

            if (data.user) {
                // Get Twitter user data from the session
                const twitterHandle = data.user.user_metadata?.user_name ||
                    data.user.user_metadata?.preferred_username ||
                    data.user.email?.split("@")[0] ||
                    "user_" + data.user.id.substring(0, 8);
                const displayName = data.user.user_metadata?.name ||
                    data.user.user_metadata?.full_name ||
                    twitterHandle;
                const avatarUrl = data.user.user_metadata?.avatar_url ||
                    data.user.user_metadata?.picture ||
                    data.user.user_metadata?.profile_image_url;

                // Create or update profile using admin client
                const { error: profileError } = await supabaseAdmin
                    .from("profiles")
                    .upsert({
                        id: data.user.id,
                        twitter_handle: twitterHandle,
                        display_name: displayName,
                        avatar_url: avatarUrl,
                        email: data.user.email,
                        updated_at: new Date().toISOString(),
                    }, {
                        onConflict: "id",
                    });

                if (profileError) {
                    console.error("Profile creation error:", profileError);
                }
            }

            // Redirect to home page with session
            const response = NextResponse.redirect(new URL("/", requestUrl.origin));

            // Set the session cookies
            if (data.session) {
                response.cookies.set({
                    name: "sb-access-token",
                    value: data.session.access_token,
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    maxAge: 60 * 60 * 24 * 7, // 1 week
                });

                response.cookies.set({
                    name: "sb-refresh-token",
                    value: data.session.refresh_token,
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    maxAge: 60 * 60 * 24 * 7, // 1 week
                });
            }

            return response;
        } catch (error) {
            console.error("Auth callback error:", error);
            return NextResponse.redirect(new URL("/?error=auth_failed", requestUrl.origin));
        }
    }

    // No code provided, redirect to home
    return NextResponse.redirect(new URL("/", requestUrl.origin));
}
