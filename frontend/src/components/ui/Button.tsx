"use client";

import { forwardRef, ButtonHTMLAttributes, useRef } from "react";
import { motion, useAnimate } from "framer-motion";
import { SoccerBall } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "booking" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#C6FF3D] text-[#0B1F14] font-extrabold border-2 border-[#C6FF3D] hover:bg-[#F4F1E8] hover:border-[#F4F1E8] shadow-[4px_4px_0_#07140D]",
  secondary:
    "bg-[#F4F1E8] text-[#0B1F14] font-extrabold border-2 border-[#F4F1E8] hover:bg-[#C6FF3D] hover:border-[#C6FF3D] shadow-[4px_4px_0_#07140D]",
  outline:
    "bg-transparent text-[#F4F1E8] font-bold border-2 border-[#F4F1E8]/35 hover:border-[#C6FF3D] hover:text-[#C6FF3D]",
  ghost:
    "bg-transparent text-[#F4F1E8] font-bold border border-[#F4F1E8]/20 hover:border-[#C6FF3D] hover:text-[#C6FF3D] hover:bg-[#F4F1E8]/5",
  danger:
    "bg-[#FF4B2B] text-[#F4F1E8] font-extrabold border-2 border-[#FF4B2B] hover:brightness-110 shadow-[4px_4px_0_#07140D]",
  booking:
    "bg-[#C6FF3D] text-[#0B1F14] font-black border-2 border-[#C6FF3D] hover:bg-[#F4F1E8] hover:border-[#F4F1E8] shadow-[5px_5px_0_#07140D]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-4 py-2 text-sm rounded-sm",
  md: "min-h-[48px] px-5 py-2.5 text-base rounded-sm",
  lg: "min-h-[54px] px-7 py-3.5 text-lg rounded-sm",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, icon, children, className, onClick, ...props }, _ref) => {
    const [scope, animate] = useAnimate();
    const ballRef = useRef<HTMLSpanElement>(null);

    const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (variant === "booking" && ballRef.current) {
        await animate(
          ballRef.current,
          { x: [0, 6, 0], rotate: [0, 180, 360] },
          { duration: 0.35 }
        );
      }
      onClick?.(e);
    };

    return (
      <motion.button
        ref={scope}
        whileTap={{ scale: 0.96, y: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center gap-2.5 font-display uppercase tracking-wider transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed select-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
        disabled={loading || props.disabled}
      >
        {variant === "booking" && !loading && (
          <span ref={ballRef} className="inline-flex items-center" aria-hidden="true">
            <SoccerBall size={18} weight="fill" />
          </span>
        )}
        {loading ? (
          <span
            className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
        ) : (
          icon
        )}
        <span className="inline-flex items-center justify-center gap-2">{children}</span>
      </motion.button>
    );
  }
);
Button.displayName = "Button";
