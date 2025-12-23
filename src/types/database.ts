export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    email: string | null
                    full_name: string | null
                    avatar_url: string | null
                    twitter_handle: string | null
                    current_streak: number
                    longest_streak: number
                    last_check_date: string | null
                    is_pro: boolean
                    created_at: string
                    updated_at: string
                    // ShipStreak additions
                    streak_count: number
                    best_streak: number
                    last_sync_at: string | null
                    freeze_credits: number
                    display_name: string | null
                }
                Insert: {
                    id: string
                    email?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    twitter_handle?: string | null
                    current_streak?: number
                    longest_streak?: number
                    last_check_date?: string | null
                    is_pro?: boolean
                    created_at?: string
                    updated_at?: string
                    streak_count?: number
                    best_streak?: number
                    last_sync_at?: string | null
                    freeze_credits?: number
                    display_name?: string | null
                }
                Update: {
                    id?: string
                    email?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    twitter_handle?: string | null
                    current_streak?: number
                    longest_streak?: number
                    last_check_date?: string | null
                    is_pro?: boolean
                    created_at?: string
                    updated_at?: string
                    streak_count?: number
                    best_streak?: number
                    last_sync_at?: string | null
                    freeze_credits?: number
                    display_name?: string | null
                }
            }
            streak_logs: {
                Row: {
                    id: string
                    user_id: string | null
                    check_date: string
                    tweet_id: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id?: string | null
                    check_date?: string
                    tweet_id?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string | null
                    check_date?: string
                    tweet_id?: string | null
                    created_at?: string
                }
            }
        }
        Functions: {
            increment_streak: {
                Args: {
                    user_uuid: string
                    tweet_id_param: string
                }
                Returns: void
            }
            check_and_reset_streaks: {
                Args: Record<string, never>
                Returns: void
            }
            get_leaderboard: {
                Args: {
                    limit_count?: number
                }
                Returns: {
                    id: string
                    twitter_handle: string
                    display_name: string | null
                    avatar_url: string | null
                    streak_count: number
                    best_streak: number
                    rank: number
                }[]
            }
        }
    }
}
