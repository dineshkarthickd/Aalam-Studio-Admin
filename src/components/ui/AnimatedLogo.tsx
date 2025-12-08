import { motion } from 'framer-motion';

interface AnimatedLogoProps {
    size?: 'small' | 'medium' | 'large';
}

export const AnimatedLogo = ({ size = 'medium' }: AnimatedLogoProps) => {
    const sizeClasses = {
        small: 'text-2xl',
        medium: 'text-4xl',
        large: 'text-6xl'
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative flex flex-col items-center justify-center p-4 cursor-default select-none"
        >
            <div className={`relative font-black tracking-widest ${sizeClasses[size]} font-sans`}>
                {/* Main 3D Text Structure */}
                <span
                    className="relative block bg-clip-text text-transparent bg-gradient-to-b from-[#FFF5C3] via-[#FDB931] to-[#996515]"
                    style={{
                        filter: 'drop-shadow(0 2px 0 #8a5a0d) drop-shadow(0 4px 0 #5c3c09) drop-shadow(0 6px 4px rgba(0,0,0,0.5))',
                        WebkitTextStroke: '1px rgba(255,255,255,0.1)'
                    }}
                >
                    AALAM
                </span>

                {/* Shine Effect */}
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-[20deg] animate-shine" />
            </div>

            <div className={`
        mt-2 font-bold tracking-[0.5em] text-transparent bg-clip-text bg-gradient-to-r from-[#8a5a0d] via-[#FDB931] to-[#8a5a0d]
        ${size === 'small' ? 'text-[0.5rem]' : size === 'medium' ? 'text-xs' : 'text-sm'}
        uppercase
      `}>
                Studio
            </div>

            {/* Glow Container */}
            <div className="absolute inset-0 bg-[#FDB931]/10 blur-[40px] rounded-full z-[-1] animate-pulse-slow" />
        </motion.div>
    );
};
