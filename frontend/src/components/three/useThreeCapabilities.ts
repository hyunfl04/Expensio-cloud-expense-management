import { useEffect, useState } from 'react';

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export interface ThreeCapabilities {
  ready: boolean;
  webgl: boolean;
  reducedMotion: boolean;
  isCoarse: boolean;
  isNarrow: boolean;
}

export function useThreeCapabilities(): ThreeCapabilities {
  const [state, setState] = useState<ThreeCapabilities>({
    ready: false,
    webgl: false,
    reducedMotion: false,
    isCoarse: false,
    isNarrow: false,
  });

  useEffect(() => {
    const update = () => {
      setState({
        ready: true,
        webgl: detectWebGL(),
        reducedMotion: prefersReducedMotion(),
        isCoarse: isCoarsePointer(),
        isNarrow: window.innerWidth < 768,
      });
    };

    update();

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    motionQuery.addEventListener('change', update);
    coarseQuery.addEventListener('change', update);
    window.addEventListener('resize', update);

    return () => {
      motionQuery.removeEventListener('change', update);
      coarseQuery.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return state;
}

export function shouldUseWebGL(
  cap: ThreeCapabilities,
  options?: { skipOnMobile?: boolean }
): boolean {
  if (!cap.ready || !cap.webgl || cap.reducedMotion) return false;
  if (options?.skipOnMobile && (cap.isCoarse || cap.isNarrow)) return false;
  return true;
}

export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return visible;
}

export function useElementInView(element: HTMLElement | null): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px', threshold: 0.05 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return inView;
}

export function usePointerParallax() {
  const [pointer] = useState(() => ({ x: 0, y: 0 }));

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [pointer]);

  return pointer;
}
