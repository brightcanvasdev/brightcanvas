import React, { useEffect } from "react";
import { motion } from "motion/react";
import { ScrollToTop } from "../utils/ScrollToTop";
import AnimatedHeading from "../components/AnimatedHeading";
import Form from "../components/Form";
import BlogCollection from "../sections/BlogCollection";
import matrixVideo from "../assets/videos/matrix.mp4";
import CloudinaryVideo from "../components/CloudinaryVideo";
import Button from "../components/Button";
import BlogsSection from "../sections/BlogsSection";
import Contact from "../sections/Contact";
import LeadGenerationIcon from "../components/LeadGenerationIcon";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AIAutomationIcon from "../components/AIAutomationIcon";
import SeoAuthorityIcon from "../components/SeoAuthorityIcon";
import CrmIntegrationIcon from "../components/CrmIntegrationIcon";
import AICallingAgentIcon from "../components/AICallingAgentIcon";
import { VibeMarketingIcon } from "../components/VibeMarketingIcon";
import LazyVisual from "../components/LazyVisual";

gsap.registerPlugin(ScrollTrigger);

const Tech = () => {
  ScrollToTop();

  useEffect(() => {
    const glow = document.querySelector(".mouse-glow");
    const video = document.querySelector(".torch-video");
    let animationFrameId;

    const moveGlow = (e) => {
      animationFrameId = requestAnimationFrame(() => {
        const docHeight = document.documentElement.scrollHeight;
        const docWidth = document.documentElement.scrollWidth;

        if (glow) {
          const boundedX = Math.max(0, Math.min(e.pageX, docWidth));
          const boundedY = Math.max(0, Math.min(e.pageY, docHeight));

          glow.style.setProperty("--x", `${boundedX}px`);
          glow.style.setProperty("--y", `${boundedY}px`);
        }
        
        if (video) {
          const boundedCX = Math.max(0, Math.min(e.clientX, window.innerWidth));
          const boundedCY = Math.max(0, Math.min(e.clientY, window.innerHeight));

          video.style.setProperty("--cx", `${boundedCX}px`);
          video.style.setProperty("--cy", `${boundedCY}px`);
        }
      });
    };

    window.addEventListener("mousemove", moveGlow, { passive: true });

    return () => {
      window.removeEventListener("mousemove", moveGlow);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <motion.div
      className="w-full min-h-screen bg-[#030712] flex flex-col justify-start items-center text-center overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      style={{ overflowX: "clip" }}
    >
      {/* Fixed Video Container */}
      <div className="fixed inset-0 top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-[#030712]">
        <video
          className="torch-video w-full h-full object-cover opacity-60" 
          autoPlay
          muted
          loop
          playsInline
        >
          <source src={matrixVideo} type="video/mp4" />
        </video>
      </div>

      {/* 1. MAIN BANNER SECTION */}
      <section
        className="relative z-20 flex flex-col justify-center items-center gap-4 lg:gap-0 w-full bg-[#030712]"
        id="Tech"
      >
        <div className="flex flex-col items-start w-full lg:w-5/6 p-10 lg:p-0">
          <h2 className="text-xl lg:text-3xl cabinetMedium mb-5 text-white text-left whitespace-nowrap" style={{marginTop:"100px"}}>
            Ai Intelligent Systems Division
          </h2>

          <div className="w-full h-full lg:h-[600px] rounded-3xl flex justify-center overflow-hidden">
            <CloudinaryVideo
              videoUrl="https://res.cloudinary.com/dllipzmff/video/upload/v1782408804/Tech_Page_banner_gftpnv.mp4"
              posterUrl="https://res.cloudinary.com/dllipzmff/image/upload/v1771165119/TechPagePoster_rdkksn.png"
              className="w-full h-full lg:h-[600px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. BACKGROUND WRAPPER */}
      <motion.div 
        className="relative z-10 w-full mt-0"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
      >
        <div className="mouse-glow"></div>

        {/* 3. CONTENT WRAPPER */}
        <div className="relative z-10 w-full text-white">
          
          {/* SECTION 1: AI Automation */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:px-0 flex flex-col lg:flex-row items-center gap-12">
              {/*<div className="w-full lg:w-[42%] flex justify-center items-center">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783493043/AI_Video-Picsart-BackgroundRemover_zhzkts.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-[46%] h-[350px] lg:h-[450px] flex justify-center items-center">
                <LazyVisual className="h-full w-full">
                  <AIAutomationIcon className="h-full w-full" />
                </LazyVisual>
              </div>

              <div className="w-full lg:w-[58%] flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="AI Automation Eliminate Manual Bottlenecks"
                  gradient="gradient-heading1"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="text-[15px] lg:text-[18px] leading-7 lg:leading-8 text-white/90 mb-6 text-left w-full">
                  Every company suffers from hidden operational drag repetitive tasks, slow approvals, data silos, and human dependency. We automate your internal workflows using AI + automation tools like n8n, Zapier, custom APIs, and AI decision engines.
                </p>
                <h4 className="text-xl lg:text-[22px] font-semibold mb-3 text-left w-full" style={{ fontFamily: "Gilroy" }}>
                  We Automate:
                </h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-[17px] leading-7 mb-6 text-left w-full">
                  <li>Lead routing & assignment</li>
                  <li>HR onboarding workflows</li>
                  <li>Proposal & invoice generation</li>
                  <li>Customer support ticket classification</li>
                  <li>Reporting dashboards</li>
                  <li>Email & follow-up systems</li>
                  <li>Multi-department coordination processes</li>
                </ul>
                <p className="text-[15px] lg:text-[16px] leading-7 text-white/90 text-left w-full">
                  Imagine removing 30–60% of operational friction within 60 days. Your team focuses on thinking. AI handles execution.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 2: AI Lead Gen */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:p-0 flex lg:flex-row gap-12 flex-col-reverse items-center">
              <div className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="AI Lead Generation Platform Agnostic"
                  gradient="gradient-heading2"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="cabinetLight text-[15px] lg:text-lg text-left mb-5 leading-7 w-full">
                  LinkedIn is powerful but your audience may live elsewhere. We build AI-driven lead generation systems across:
                </p>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">We Automate:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>LinkedIn</li>
                  <li>Instagram</li>
                  <li>Facebook</li>
                  <li>Email</li>
                  <li>Cold Email Infrastructure</li>
                  <li>WhatsApp</li>
                  <li>Website Funnels</li>
                  <li>Google Ads & Meta Ads</li>
                  <li>Industry-specific platforms</li>
                </ul>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">How it Works:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>Define your ICP deeply (pain points, triggers, buying signals).</li>
                  <li>Map buyer journey touchpoints.</li>
                  <li>Deploy AI-driven outreach & retargeting.</li>
                  <li>Capture, qualify, and nurture leads automatically.</li>
                  <li>Push to CRM with scoring & priority tagging.</li>
                </ul>
                <p className="cabinetLight text-[15px] lg:text-lg text-left w-full">
                  Your lead engine becomes data-driven, not hope-driven.
                </p>
              </div>
              {/*<div className="w-full lg:w-1/2 flex items-center justify-center rounded-lg">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783493399/AI_Lead_Generation-Picsart-BackgroundRemover_g1bgxj.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-1/2 h-[350px] lg:h-[450px] flex items-center justify-center overflow-visible">
                <LazyVisual className="w-full h-full">
                  <LeadGenerationIcon className="w-full h-full" />
                </LazyVisual>
              </div>
            </div>
          </section>

          {/* SECTION 3: SEO Engine */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:p-0 flex lg:flex-row-reverse gap-12 flex-col-reverse items-center">
              <div className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="SEO Boosting Organic Authority Engine"
                  gradient="gradient-heading3"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="cabinetLight text-[15px] lg:text-lg text-left mb-5 leading-7 w-full">
                  Traffic without authority is noise. Authority without traffic is invisible. We combine AI-driven keyword intelligence, content clustering, and technical SEO optimization to increase organic discoverability.
                </p>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">What we Build:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>AI keyword gap analysis</li>
                  <li>Competitor reverse-engineering</li>
                  <li>SEO-optimized landing pages</li>
                  <li>Blog clusters targeting buying intent</li>
                  <li>Technical performance improvements</li>
                  <li>AI-generated but human-refined content strategy</li>
                  <li>Local & global search positioning</li>
                </ul>
                <p className="cabinetLight text-[15px] lg:text-lg text-left w-full">
                  SEO isn’t just ranking for vanity keywords, It’s owning your industry conversations.
                </p>
              </div>
              {/*<div className="w-full lg:w-1/2 flex items-center justify-center overflow-hidden rounded-lg">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783493741/SEO-Picsart-BackgroundRemover_jspvit.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-1/2 h-[380px] lg:h-[480px] flex items-center justify-center overflow-hidden rounded-lg">
                <LazyVisual className="h-full w-full">
                  <SeoAuthorityIcon className="h-full w-full" />
                </LazyVisual>
              </div>
            </div>
          </section>

          {/* SECTION 4: CRM Integration */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:p-0 flex lg:flex-row gap-12 flex-col-reverse items-center">
              <div className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="CRM Integration Centralized Intelligence"
                  gradient="gradient-heading4"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="cabinetLight text-[15px] lg:text-lg text-left mb-5 leading-7 w-full">
                  Disconnected tools kill growth. We integrate your CRM (HubSpot, Zoho, Salesforce, GoHighLevel, custom CRM, etc.) with your entire marketing and sales ecosystem.
                </p>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">What you Get:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>Automated lead capture from all platforms</li>
                  <li>Lead scoring & segmentation</li>
                  <li>Automated nurturing workflows</li>
                  <li>Real-time pipeline visibility</li>
                  <li>Performance dashboards</li>
                  <li>Sales team activity tracking</li>
                  <li>Revenue forecasting</li>
                </ul>
                <p className="cabinetLight text-[15px] lg:text-lg text-left w-full">
                  Your CRM becomes your command center not just a contact list.
                </p>
              </div>
              {/*<div className="w-full lg:w-1/2 flex items-center justify-center rounded-lg">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783494026/CRM_Integration-Picsart-BackgroundRemover_s6qhgu.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-1/2 h-[420px] lg:h-[520px] flex items-center justify-center rounded-lg">
                <LazyVisual className="h-full w-full">
                  <CrmIntegrationIcon className="h-full w-full" />
                </LazyVisual>
              </div>

            </div>
          </section>

          {/* SECTION 5: AI Calling Agents */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:p-0 flex lg:flex-row-reverse gap-12 flex-col-reverse items-center">
              <div className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="AI Calling Agents 24/7 Sales & Follow-Up"
                  gradient="gradient-heading5"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="cabinetLight text-[15px] lg:text-lg text-left mb-5 leading-7 w-full">
                  Speed to contact = higher conversion.
                </p>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">We deploy AI voice agents that:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>Call new leads instantly</li>
                  <li>Qualify prospects via conversational AI</li>
                  <li>Answer FAQs</li>
                  <li>Schedule appointment</li>
                  <li>Send SMS/Email follow-ups</li>
                  <li>Re-engage cold leads</li>
                </ul>
                <p className="cabinetLight text-[15px] lg:text-lg text-left w-full">
                  Human-like voice. Script-trained on your brand. Available 24/7
                </p>
              </div>
              {/*<div className="w-full lg:w-1/2 flex items-center justify-center overflow-hidden rounded-lg">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783494224/AI_Calling_Agents-Picsart-BackgroundRemover_cs8vfc.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-1/2 h-[400px] lg:h-[500px] flex items-center justify-center overflow-hidden rounded-lg">
                <LazyVisual className="h-full w-full">
                  <AICallingAgentIcon className="h-full w-full" />
                </LazyVisual>
              </div>
            </div>
          </section>

          {/* SECTION 6: Vibe Marketing Tech */}
          <section className="w-full flex justify-center py-12 lg:py-16">
            <div className="w-full lg:w-5/6 px-8 lg:p-0 flex lg:flex-row gap-12 flex-col-reverse items-center">
              <div className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left">
                <AnimatedHeading
                  text="Vibe Marketing Tech"
                  gradient="gradient-heading6"
                  className="fall-heading text-lg md:text-2xl lg:text-[32px] lg:leading-[44px] font-bold mb-4 text-left whitespace-nowrap"
                />
                <p className="cabinetLight text-[15px] lg:text-lg text-left mb-5 leading-7 w-full">
                  Marketing today is emotional before it’s logical. We combine AI analytics + creative storytelling + behavioral targeting to create “vibe-based marketing systems.”
                </p>
                <h4 className="cabinetMedium text-lg lg:text-xl font-semibold mb-3 w-full">What That Means:</h4>
                <ul className="list-disc list-inside space-y-2 text-[15px] lg:text-lg mb-6 w-full">
                  <li>Audience sentiment analysis</li>
                  <li>Trend-based content triggers</li>
                  <li>Behavioral ad sequencing</li>
                  <li>Personalized landing experiences</li>
                  <li>AI-powered creative testing</li>
                  <li>Emotional brand positioning in ads</li>
                </ul>
                <p className="cabinetLight text-[15px] lg:text-lg text-left w-full">
                  We don’t just market products, we create digital gravity.
                </p>
              </div>
              {/*<div className="w-full lg:w-1/2 flex items-center justify-center rounded-lg">
                <video autoPlay muted loop playsInline className="w-[85%] lg:w-[90%] object-contain">
                  <source src="https://res.cloudinary.com/dllipzmff/video/upload/v1783494460/Vibe_Marketing-Picsart-BackgroundRemover_dmvds2.webm" type="video/mp4" />
                </video>
              </div>*/}
              <div className="w-full lg:w-1/2 h-[400px] lg:h-[500px] flex items-center justify-center rounded-lg">
                <LazyVisual className="w-full h-full">
                  <VibeMarketingIcon className="w-full h-full" />
                </LazyVisual>
              </div>
            
            </div>
          </section>

          {/* Contact & Blogs */}
          <div className="w-full h-full flex flex-col justify-center items-center gap-8 lg:gap-16 px-8 lg:py-5 text-center">
            <Contact />
          </div>
          <BlogsSection />
          
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Tech;