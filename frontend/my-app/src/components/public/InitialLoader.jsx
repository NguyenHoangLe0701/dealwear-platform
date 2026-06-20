// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import logoDark from '../../assets/logo DW-04.png';

export default function InitialLoader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Artificial delay for the artistic loader
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const text = "DEALWEAR";

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      }
    },
    exit: {
      opacity: 0,
      y: -50,
      transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] }
    }
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 50, rotateX: -90, filter: 'blur(10px)' },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }
    }
  };

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="loader"
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#050505] overflow-hidden"
        >
          {/* Animated background glows */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] rounded-full bg-white/5 blur-[100px]"
          />
          
          <motion.div
            variants={containerVariants}
            className="relative flex items-center gap-1 sm:gap-2 perspective-[1000px]"
          >
            {/* Logo image mark */}
            <motion.img
              variants={letterVariants}
              src={logoDark}
              alt="DV Logo"
              className="mr-3 w-12 h-12 sm:w-16 sm:h-16 object-contain"
            />
            
            {text.split('').map((char, index) => (
              <motion.div
                key={`${char}-${index}`}
                variants={letterVariants}
                className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter"
                style={{ WebkitTextStroke: index > 3 ? '1px rgba(255,255,255,0.3)' : 'none', color: index > 3 ? 'transparent' : 'white' }}
              >
                {char}
              </motion.div>
            ))}
          </motion.div>
          
          {/* Progress line */}
          <motion.div 
            className="absolute bottom-20 w-48 h-[2px] bg-white/10 rounded-full overflow-hidden"
          >
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
              className="w-full h-full bg-white"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
