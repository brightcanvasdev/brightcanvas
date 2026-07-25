import { useEffect, useRef, useState } from "react";

/**
 * Wrap any heavy visual (a react-three-fiber <Canvas> icon, a video, etc.)
 * with this. It only mounts the children when the wrapper scrolls into
 * view, and unmounts them again once it scrolls well outside the viewport
 * — freeing the WebGL context / stopping the render loop instead of
 * letting it run forever off-screen.
 *
 * Usage:
 *   <LazyVisual className="w-full h-full">
 *     <AIAutomationIcon className="h-full w-full" />
 *   </LazyVisual>
 */
export default function LazyVisual({
  children,
  className,
  rootMargin = "300px 0px", // start mounting a bit before it enters view
  placeholder = null, // optional element to show while unmounted
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className}>
      {inView ? children : placeholder}
    </div>
  );
}