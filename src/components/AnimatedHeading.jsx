import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

const AnimatedHeading = ({ text, className = "", gradient = "" }) => {
  const headingRef = useRef(null);

  useEffect(() => {
    const el = headingRef.current;
    
    // Split the text into individual character spans
    const split = new SplitType(el, { types: "chars", tagName: "span" });
    const chars = split.chars;

    // Grab original styling parameters for cloning
    const computedStyle = getComputedStyle(el);
    const gradientImage = computedStyle.backgroundImage;
    const fontFamily = computedStyle.fontFamily;
    const fontWeight = computedStyle.fontWeight;
    const fontStyle = computedStyle.fontStyle;
    const letterSpacing = computedStyle.letterSpacing;

    const headingRect = el.getBoundingClientRect();

    // Map inline styles to original characters for correct gradient backgrounds
    chars.forEach((char) => {
      const charRect = char.getBoundingClientRect();
      const offsetX = charRect.left - headingRect.left;
      const offsetY = charRect.top - headingRect.top;

      Object.assign(char.style, {
        backgroundImage: gradientImage,
        backgroundSize: `${headingRect.width}px ${headingRect.height}px`,
        backgroundPosition: `-${offsetX}px -${offsetY}px`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        display: "inline-block",
      });
    });

    gsap.set(chars, {
      y: 0, x: 0, rotation: 0, opacity: 1,
      transformOrigin: "50% 50%",
      willChange: "transform,opacity",
    });

    // Main document overlay container for clean scrolling animations
    const overlay = document.createElement("div");
    Object.assign(overlay.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: `${document.documentElement.scrollHeight}px`,
      pointerEvents: "none",
      overflow: "visible",
      zIndex: "9999",
    });
    document.body.appendChild(overlay);

    const resizeOverlay = () => {
      overlay.style.height = `${document.documentElement.scrollHeight}px`;
    };
    window.addEventListener("resize", resizeOverlay);

    let clones = [];
    let fallTl = null;
    let built = false;

    const buildClones = () => {
      if (built) return;
      built = true;

      const vh = window.innerHeight;
      
      // Recalculate container bounds exactly when the text comes into view
      const freshHeadingRect = el.getBoundingClientRect();

      clones = chars.map((char) => {
        const rect = char.getBoundingClientRect();
        const cs = getComputedStyle(char);
        
        // Compute accurate absolute screen coordinates
        const pageLeft = rect.left + window.scrollX;
        const pageTop = rect.top + window.scrollY;
        
        const freshOffsetX = rect.left - freshHeadingRect.left;
        const freshOffsetY = rect.top - freshHeadingRect.top;

        const clone = document.createElement("span");
        clone.textContent = char.textContent;
        Object.assign(clone.style, {
          position: "absolute",
          left: `${pageLeft}px`,
          top: `${pageTop}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          fontFamily,
          fontWeight,
          fontStyle,
          letterSpacing,
          fontSize: cs.fontSize,
          lineHeight: cs.lineHeight,
          backgroundImage: gradientImage,
          backgroundSize: `${freshHeadingRect.width}px ${freshHeadingRect.height}px`,
          backgroundPosition: `-${freshOffsetX}px -${freshOffsetY}px`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
          display: "inline-block",
          willChange: "transform,opacity",
        });
        overlay.appendChild(clone);
        return clone;
      });

      gsap.set(clones, { y: 0, x: 0, rotation: 0, scale: 1, opacity: 1 });
      gsap.set(chars, { opacity: 0 });

      fallTl = gsap.timeline({
        paused: true,
        scrollTrigger: {
          trigger: el,
          start: "top top+=210", 
          end: "top 15%",     
          scrub: 1,            
        },
      });

      fallTl.to(clones, {
        y: () => gsap.utils.random(vh * 0.6, vh + 200),
        x: () => gsap.utils.random(-140, 140),
        rotation: () => gsap.utils.random(-220, 220),
        scale: () => gsap.utils.random(0.5, 1),
        opacity: 0,
        duration: () => gsap.utils.random(1.4, 2.4),
        stagger: { each: 0.012, from: "random" },
        ease: "power1.inOut",
      });

      fallTl.eventCallback("onUpdate", () => {
        if (fallTl.progress() <= 0.001) {
          gsap.set(chars, { opacity: 1 });
          gsap.set(clones, { opacity: 0 });
        } else {
          gsap.set(chars, { opacity: 0 });
        }
      });
    };

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 120%",
      end: "bottom -20%",
      onEnter: buildClones,
      onEnterBack: buildClones,
    });

    return () => {
      window.removeEventListener("resize", resizeOverlay);
      st.kill();
      fallTl?.scrollTrigger?.kill();
      fallTl?.kill();
      clones.forEach((c) => c.remove());
      overlay.remove();
      split.revert();
    };
  }, []);

  return (
    <h2 ref={headingRef} className={`${gradient} ${className}`}>
      {text}
    </h2>
  );
};

export default AnimatedHeading;