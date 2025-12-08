import { motion } from 'framer-motion';

export const AnimatedText = () => {
    return (
        <div className="flex flex-col items-center justify-center p-2 select-none">
            <motion.h1
                initial={{ filter: 'blur(10px)', opacity: 0, scale: 0.95 }}
                animate={{ filter: 'blur(0px)', opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="text-3xl font-bold tracking-tight text-primary font-sans"
            >
                AALAM
            </motion.h1>

            <motion.p
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-[0.6rem] font-medium tracking-[0.4em] text-muted-foreground uppercase mt-1"
            >
                Studio Admin
            </motion.p>
        </div>
    );
};
