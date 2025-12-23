"use client";

import { motion } from "framer-motion";

interface FlameIconProps {
    state: "normal" | "warning" | "danger" | "dead";
    size?: number;
}

export function FlameIcon({ state, size = 120 }: FlameIconProps) {
    const getFlameColor = () => {
        switch (state) {
            case "dead":
                return "#71717a"; // gray
            case "danger":
                return "#dc2626"; // red
            case "warning":
                return "#f97316"; // orange
            default:
                return "#f97316"; // orange
        }
    };

    const getAnimation = (): any => {
        switch (state) {
            case "dead":
                return {};
            case "danger":
                return {
                    scale: [1, 1.1, 1],
                    rotate: [-2, 2, -2],
                    transition: {
                        duration: 0.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                    },
                };
            case "warning":
                return {
                    scale: [1, 1.05, 1],
                    opacity: [1, 0.8, 1],
                    transition: {
                        duration: 1,
                        repeat: Infinity,
                        ease: "easeInOut",
                    },
                };
            default:
                return {
                    scale: [1, 1.02, 1],
                    transition: {
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    },
                };
        }
    };

    return (
        <motion.div animate={getAnimation()} className="relative">
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M12 2C12 2 8 6 8 10C8 12.2091 9.79086 14 12 14C14.2091 14 16 12.2091 16 10C16 6 12 2 12 2Z"
                    fill={getFlameColor()}
                    opacity="0.9"
                />
                <path
                    d="M12 6C12 6 10 8 10 10C10 11.1046 10.8954 12 12 12C13.1046 12 14 11.1046 14 10C14 8 12 6 12 6Z"
                    fill={state === "dead" ? "#52525b" : "#fbbf24"}
                    opacity="0.8"
                />
                <path
                    d="M8 10C8 12.2091 9.79086 14 12 14C14.2091 14 16 12.2091 16 10C16 10 15 12 14 14C13 16 12 18 12 20C12 21.1046 11.1046 22 10 22C8.89543 22 8 21.1046 8 20C8 18 8 16 8 14C8 12 8 10 8 10Z"
                    fill={getFlameColor()}
                    opacity="0.6"
                />
            </svg>

            {state !== "dead" && (
                <motion.div
                    className="absolute inset-0 rounded-full blur-2xl"
                    style={{
                        background: `radial-gradient(circle, ${getFlameColor()}40 0%, transparent 70%)`,
                    }}
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.8, 0.5],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            )}
        </motion.div>
    );
}
