'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * useReducedMotion is null on the server and true/false on the client, which makes
 * `initial` props differ and breaks hydration. Report "no preference" until mounted;
 * MotionConfig reducedMotion="user" in the site layout still collapses the motion.
 */
export function useReducedMotionSafe() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? !!reduce : false;
}
