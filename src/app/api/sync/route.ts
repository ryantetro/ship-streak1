import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST(request: Request) {
    try {
        // Get user from server-side auth
        const cookieStore = await cookies();
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() {
                        return cookieStore.getAll();
                    },
                    setAll(cookiesToSet) {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    },
                },
            }
        );

        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get user's profile
        const { data: profile, error: profileError } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (profileError || !profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        // Check if user has a Twitter handle
        if (!profile.twitter_handle) {
            return NextResponse.json({
                error: "Please add your Twitter handle in your profile settings"
            }, { status: 400 });
        }

        // Check if user already synced today
        if (profile.last_sync_at) {
            const lastSync = new Date(profile.last_sync_at);
            const now = new Date();
            const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);

            if (hoursSinceSync < 24) {
                return NextResponse.json({
                    message: "Already synced today",
                    streak: profile.streak_count,
                    alreadySynced: true,
                });
            }
        }

        // Fetch recent tweets from X API
        const twitterHandle = profile.twitter_handle;
        const bearerToken = process.env.TWITTER_BEARER_TOKEN;

        if (!bearerToken) {
            return NextResponse.json({ error: "Twitter API not configured" }, { status: 500 });
        }

        // Get user ID from Twitter
        const userResponse = await fetch(
            `https://api.twitter.com/2/users/by/username/${twitterHandle}`,
            {
                headers: {
                    Authorization: `Bearer ${bearerToken}`,
                },
            }
        );

        if (!userResponse.ok) {
            return NextResponse.json({ error: "Failed to fetch Twitter user" }, { status: 500 });
        }

        const userData = await userResponse.json();
        const twitterUserId = userData.data?.id;

        if (!twitterUserId) {
            return NextResponse.json({ error: "Twitter user not found" }, { status: 404 });
        }

        // Fetch recent tweets
        const tweetsResponse = await fetch(
            `https://api.twitter.com/2/users/${twitterUserId}/tweets?max_results=20&tweet.fields=created_at,text`,
            {
                headers: {
                    Authorization: `Bearer ${bearerToken}`,
                },
            }
        );

        if (!tweetsResponse.ok) {
            return NextResponse.json({ error: "Failed to fetch tweets" }, { status: 500 });
        }

        const tweetsData = await tweetsResponse.json();
        const tweets = tweetsData.data || [];

        // Check for #buildinpublic tweet in last 24 hours
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const validTweet = tweets.find((tweet: any) => {
            const tweetDate = new Date(tweet.created_at);
            const hasHashtag = tweet.text.toLowerCase().includes("#buildinpublic");
            const isRecent = tweetDate >= twentyFourHoursAgo;
            return hasHashtag && isRecent;
        });

        if (!validTweet) {
            return NextResponse.json({
                error: "No #buildinpublic tweet found in the last 24 hours",
                streak: profile.streak_count,
            }, { status: 400 });
        }

        // Increment streak
        const { error: incrementError } = await supabaseAdmin.rpc("increment_streak", {
            user_uuid: user.id,
            tweet_id_param: validTweet.id,
        });

        if (incrementError) {
            console.error("Increment streak error:", incrementError);
            return NextResponse.json({ error: "Failed to update streak" }, { status: 500 });
        }

        // Fetch updated profile
        const { data: updatedProfile } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        return NextResponse.json({
            success: true,
            streak: updatedProfile?.streak_count || profile.streak_count + 1,
            message: "Streak updated!",
        });

    } catch (error) {
        console.error("Sync error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
