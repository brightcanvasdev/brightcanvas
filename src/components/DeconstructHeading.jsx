import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

const DeconstructHeading = ({ children, className, style }) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const ctx = gsap.context(() => {
      // Wait for Framer Motion page transition to complete (1s duration + 200ms buffer)
      gsap.delayedCall(1.2, () => {
        // Split heading into characters
        const split = new SplitType(element, {
          types: "chars",
          tagName: "span",
        });

        const chars = split.chars;
        if (!chars || chars.length === 0) return;

        // Set initial state for characters (fully visible, no transform)
        gsap.set(chars, {
          display: "inline-block",
          transformOrigin: "50% 0%",
          willChange: "transform, opacity",
          opacity: 1, // Explicitly set opacity to 1
          y: 0,
          x: 0,
          rotation: 0,
          scale: 1,
        });

        // Create timeline for each character with realistic physics
        chars.forEach((char, i) => {
          // Generate deterministic random values for consistent behavior
          const seed = i * 123.456;
          const random1 = (Math.sin(seed) + 1) / 2;
          const random2 = (Math.sin(seed * 1.5) + 1) / 2;
          const random3 = (Math.sin(seed * 2.3) + 1) / 2;
          const random4 = (Math.sin(seed * 3.7) + 1) / 2;

          // Physics-based fall parameters
          const fallDistance = 400 + random1 * 500; // 400-900px down (gravity pull)
          const horizontalDrift = (random2 * 180 - 90) * (i % 2 === 0 ? 1 : -1); // ±90px horizontal scatter
          const rotationAmount = (random3 * 720 - 360); // -360 to 360 degrees (multiple spins)
          const scaleAmount = 0.2 + random4 * 0.3; // 0.2 to 0.5 (shrink as it falls)
          
          // Stagger delay for more organic feel
          const staggerDelay = (i % 5) * 0.02; // Group letters in batches

          // Create scroll-triggered animation
          gsap.to(char, {
            y: fallDistance,
            x: horizontalDrift,
            rotation: rotationAmount,
            scale: scaleAmount,
            opacity: 0.1, // Nearly invisible but still rendered
            ease: "power2.in", // Accelerating (gravity effect)
            scrollTrigger: {
              trigger: element,
              start: "top 100px", // Animation starts when heading reaches 100px from top
              end: "top -150px", // Ends when heading is well past viewport
              scrub: 1.2, // Smooth scrubbing tied to scroll
              invalidateOnRefresh: true,
            },
            delay: staggerDelay,
          });
        });

        // Refresh ScrollTrigger after all animations are set up
        ScrollTrigger.refresh();
      });
    }, element);

    return () => {
      // Cleanup: revert SplitType and kill GSAP context
      SplitType.revert(element);
      ctx.revert();
    };
  }, []);

  return (
    <h2
      ref={ref}
      className={className}
      style={{
        ...style,
        display: "inline-block",
        position: "relative",
        opacity: 1, // Ensure h2 itself is always visible
      }}
    >
      {children}
    </h2>
  );
};

export default DeconstructHeading;
