"use client";

import { motion } from "framer-motion";

function FloatingPaths({ position }) {
    const paths = Array.from({ length: 36 }, (_, i) => ({
        id: i,
        d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position
            } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position
            } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position
            } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
        width: 0.5 + i * 0.03,
    }));

    return (
        <div className="floating-paths-container">
            <svg
                className="floating-paths-svg"
                viewBox="0 0 696 316"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {paths.map((path) => (
                    <motion.path
                        key={path.id}
                        d={path.d}
                        stroke="url(#fedeGrad)"
                        strokeWidth={path.width}
                        strokeOpacity={0.08 + path.id * 0.015}
                        initial={{ pathLength: 0.3, opacity: 0.4 }}
                        animate={{
                            pathLength: 1,
                            opacity: [0.2, 0.55, 0.2],
                            pathOffset: [0, 1, 0],
                        }}
                        transition={{
                            duration: 20 + Math.random() * 10,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    />
                ))}
                <defs>
                    <linearGradient id="fedeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6C5CE7" />
                        <stop offset="100%" stopColor="#00CEC9" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    );
}

export function BackgroundPaths({ children }) {
    return (
        <div className="background-paths-root">
            <div className="background-paths-layer">
                <FloatingPaths position={1} />
                <FloatingPaths position={-1} />
            </div>
            {children}
        </div>
    );
}