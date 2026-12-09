'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { hasBooted } from '@/components/site/page-transition'

/**
 * Dirender ulang di setiap navigasi. Halaman baru masuk halus (naik sedikit dan memudar);
 * pada muat pertama tidak ada animasi agar konten langsung terlihat.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const [animate] = useState(() => hasBooted() && !reduce)
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
