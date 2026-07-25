import React, { useState, useEffect } from "react";

import gallery1 from "../assets/GalleryImages/gallery1.jpg";
import gallery2 from "../assets/GalleryImages/gallery2.jpg";
import gallery3 from "../assets/GalleryImages/gallery3.jpg";
import gallery4 from "../assets/GalleryImages/gallery4.jpg";
import gallery5 from "../assets/GalleryImages/gallery5.png";
import gallery6 from "../assets/GalleryImages/gallery6.png";

const images = [
  { id: 1, src: gallery1, alt: "3D Isometric Architecture" },
  { id: 2, src: gallery2, alt: "Red Arch Typography" },
  { id: 3, src: gallery3, alt: "Abstract Face Sculpture" },
  { id: 4, src: gallery4, alt: "Dark Fantasy Temple" },
  { id: 5, src: gallery5, alt: "OPPO Drone Product" },
  { id: 6, src: gallery6, alt: "Finance App UI" },
];

const CurvedGallery = () => {
  // Triple the array to create a seamless infinite loop window
  const extendedImages = [...images, ...images, ...images];
  // Start the actual "center" focus at the middle set (which is index 6)
  const [currentIndex, setCurrentIndex] = useState(images.length);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [slideWidth, setSlideWidth] = useState(45);

  useEffect(() => {
    const updateSlideWidth = () => {
      if (window.innerWidth < 640) {
        setSlideWidth(80); // Mobile
      } else if (window.innerWidth < 768) {
        setSlideWidth(60); // Small Tablet
      } else if (window.innerWidth < 1024) {
        setSlideWidth(50); // Tablet
      } else {
        setSlideWidth(45); // Desktop / large screens
      }
    };

    updateSlideWidth();
    window.addEventListener("resize", updateSlideWidth);

    return () => window.removeEventListener("resize", updateSlideWidth);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev + 1);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleTransitionEnd = () => {
    // Once it slides all the way past the middle set, snap it back silently
    if (currentIndex >= images.length * 2) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex - images.length);
    } else if (currentIndex < images.length) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex + images.length);
    }
  };

  return (
    <section className="relative w-full bg-black overflow-hidden h-[280px] sm:h-[320px] md:h-[380px] lg:h-[420px] flex flex-col items-center justify-center">
      {/* ── TOP CURVED BLACK MASK ──
          FIX: was `w-full` directly on the full-bleed <section>, so on
          wide monitors it stretched across the whole viewport while
          the cards below it are capped at max-w-[1600px]. That
          mismatch is what produced the visible seam/edge at large
          widths. Now it's wrapped in the exact same max-w-[1600px]
          mx-auto box as the stage, so the curve always scales in
          lockstep with the cards, at every screen size. */}
      <div className="absolute top-[50px] lg:top-[27px] left-0 w-full z-30 pointer-events-none">
        <div className="w-full max-w-[1600px] mx-auto">
          <svg
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            className="w-full h-[30px] sm:h-[45px] md:h-[65px] lg:h-[90px]"
          >
            <path
              d="
                M0 0
                L1440 0
                L1440 20
                C1100 70 340 180 0 20
                Z
              "
              fill="black"
            />
          </svg>
        </div>
      </div>

      {/*
        ── STAGE ──
        FIX: the outer <section> is intentionally full-width (for the
        black bleed background), but that meant `slideWidth` (a %) was
        being calculated against the *raw viewport width*. On a wide
        desktop/monitor, 45% of the viewport is much bigger than a
        card's `max-w-[650px]` cap, so each "slot" was far wider than
        the visible card inside it — producing the huge uneven gaps /
        "bursting" layout you saw at large sizes.

        Capping the stage itself with `max-w-[1600px] mx-auto` means
        the 45% translateX math is always relative to a bounded width,
        so it stays in proportion to the card's own max-width no
        matter how wide the monitor is.
      */}
      <div className="relative w-full max-w-[1600px] mx-auto overflow-hidden py-2 sm:py-2 md:py-4 z-10">
        <div
          className="flex items-center w-full"
          style={{
            transform: `translateX(-${(currentIndex - 1) * slideWidth}%)`,
            transition: isTransitioning
              ? "transform 700ms cubic-bezier(0.4, 0, 0.2, 1)"
              : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {extendedImages.map((img, i) => {
            const isCenter = i === currentIndex;
            return (
              <div
                key={`${i}-${img.id}`}
                className="w-[100%] sm:w-[70%] md:w-[50%] lg:w-[45%] flex-shrink-0 flex items-center justify-center px-0"
              >
                <div
                  className={`w-full max-w-[280px] sm:max-w-[350px] md:max-w-[500px] lg:max-w-[650px] rounded-[1rem] sm:rounded-[2rem] overflow-hidden transition-all duration-700 ease-in-out ${
                    isCenter
                      ? "scale-99 shadow-[0_20px_50px_rgba(0,0,0,0.5)] brightness-100"
                      : "scale-99 brightness-[0.6]"
                  }`}
                  style={{ aspectRatio: "16/9" }}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── BOTTOM CURVED BLACK MASK ── (same fix as top mask) */}
      <div className="absolute bottom-[50px] lg:bottom-[27px] left-0 w-full z-30 pointer-events-none">
        <div className="w-full max-w-[1600px] mx-auto">
          <svg
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            className="w-full h-[30px] sm:h-[45px] md:h-[65px] lg:h-[90px]"
          >
            <path
              d="
                M0 180
                C340 150 1100 20 1440 180
                L1440 200
                L0 200
                Z
              "
              fill="black"
            />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default CurvedGallery;