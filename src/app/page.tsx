"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { HeroLoggedOut } from "@/components/hero-logged-out";
import { FlameDashboard } from "@/components/flame-dashboard";
import { GlobalLeaderboard } from "@/components/global-leaderboard";
import { StreakCalendar } from "@/components/streak-calendar";
import type { Database } from "@/types/database";
import type { User } from "@supabase/supabase-js";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      const response = await fetch("/api/sync", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to sync");
        return;
      }

      // Refresh profile
      if (user) {
        await fetchProfile(user.id);
      }
    } catch (error) {
      console.error("Sync error:", error);
      alert("Failed to sync. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <main>
      {!user || !profile ? (
        <>
          <HeroLoggedOut />
          <GlobalLeaderboard />
        </>
      ) : (
        <div className="min-h-screen bg-[#09090b]">
          <div className="container mx-auto px-4 py-8 space-y-8">
            <FlameDashboard profile={profile} onSync={handleSync} />
            <StreakCalendar userId={user.id} />
            <GlobalLeaderboard />
          </div>
        </div>
      )}
    </main>
  );
}


