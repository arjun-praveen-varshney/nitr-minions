"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Shield, ChevronRight, LayoutDashboard, Database, FileText } from "lucide-react";
import { Hexagon3D } from "@/components/ui/Hexagon3D";
import { WavyTop, WavyBottom } from "@/components/ui/waves";
import { Button } from "@/components/ui/button";

const DashboardMockup = () => {
  return (
    <div className="w-full max-w-[800px] aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 flex bg-gradient-cv relative">
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-overlay">
         <WavyBottom />
      </div>
      
      {/* Sidebar Mock */}
      <div className="w-48 lg:w-56 bg-black h-full border-r border-white/10 p-4 flex flex-col relative z-20">
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none overflow-hidden">
           <WavyTop />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold tracking-tight text-white mb-8 mt-2">AEGIS</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3 bg-white/10 text-white px-3 py-2 rounded-md font-medium text-sm">
              <LayoutDashboard className="w-4 h-4 text-[#77e4e1]" /> Dashboard
            </div>
            <div className="flex items-center gap-3 text-white/50 px-3 py-2 rounded-md font-medium text-sm">
              <Database className="w-4 h-4" /> Data Records
            </div>
            <div className="flex items-center gap-3 text-white/50 px-3 py-2 rounded-md font-medium text-sm">
              <FileText className="w-4 h-4" /> DSAR Mgmt
            </div>
            <div className="flex items-center gap-3 text-white/50 px-3 py-2 rounded-md font-medium text-sm">
              <Shield className="w-4 h-4" /> Consent Tiers
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Mock */}
      <div className="flex-1 p-6 flex flex-col gap-4 relative z-20">
        
        {/* Top Banner Dashboard */}
        <div className="w-full h-16 bg-black rounded-xl border border-white/10 relative overflow-hidden flex items-center px-6">
          <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
             <WavyBottom />
          </div>
          <h3 className="text-2xl font-bold text-white relative z-10 tracking-wider">DASHBOARD</h3>
        </div>

        {/* Middle Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black rounded-xl border border-white/10 p-5 min-h-[160px] flex flex-col">
             <h4 className="text-sm font-bold text-white mb-1">UPLOAD DATA SOURCE</h4>
             <p className="text-[10px] text-white/60 mb-3">Upload CSV or JSON files for AI scanning</p>
             <div className="flex-1 rounded-lg bg-white/10 border border-white/5 flex items-center justify-center">
             </div>
          </div>

          <div className="bg-black rounded-xl border border-white/10 p-5 min-h-[160px] flex flex-col">
             <h4 className="text-sm font-bold text-white mb-4">COMPLIANCE SOURCE</h4>
             <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full border-4 border-blue-500/20 border-t-blue-500 border-l-blue-500 flex items-center justify-center">
                  <span className="text-xl font-bold text-white">67%</span>
                </div>
                <div className="flex flex-col gap-1 text-[10px] text-white/80">
                  <p>Data Mapped: 87%</p>
                  <p>Consents: 95%</p>
                  <p>DSARs Resolved: 78%</p>
                </div>
             </div>
             <div className="mt-auto flex justify-between items-center w-full">
               <span className="text-xs text-white">67% Compliant</span>
               <span className="text-[8px] text-[#77e4e1]">DPDP ACT 2023</span>
             </div>
          </div>
        </div>

        {/* Bottom Card */}
        <div className="flex-1 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 p-5 mt-2">
           <div className="flex justify-between items-start">
             <div>
               <p className="text-sm font-medium text-black/80">Pending DSARs : 5 Pending</p>
               <p className="text-xs text-black/60">Data Subject Access Requests from citizens</p>
             </div>
             <span className="text-xs font-semibold text-black/70">ACTION</span>
           </div>
        </div>

      </div>
    </div>
  );
};

export default function Home() {
  const { scrollYProgress } = useScroll();
  const yElement = useTransform(scrollYProgress, [0, 1], [0, 300]);

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white font-aileron overflow-hidden overflow-x-hidden selection:bg-fuchsia-500/30">
      
      {/* --- Sticky Navbar --- */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-[#0a0f1a]/60 border-b border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-[#77e4e1]" />
            <div className="flex flex-col leading-none">
              <span className="text-xl font-bold tracking-tight text-white">AEGIS</span>
            </div>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:bg-white/10 rounded-full px-6">
                Log In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-white text-black hover:bg-white/90 rounded-full px-6 font-semibold shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </nav>
      
      {/* --- Section 1: Hero --- */}
      <section className="relative w-full min-h-[90vh] flex items-center pt-20 pb-32 bg-gradient-cv">
        <div className="absolute inset-x-0 bottom-0 pointer-events-none z-10 w-full">
           <WavyBottom />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-20 w-full flex flex-col md:flex-row items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="md:w-1/2 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-4 text-sm text-[#77e4e1]">
              <Shield className="h-4 w-4" />
              <span>India&apos;s First DPDP Compliant Platform</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              Welcome To <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
                AEGIS
              </span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 font-light max-w-lg mt-4 leading-relaxed">
              See it, Control it, Erase it. Total DPDP Clarity for You.
            </p>
            
            <div className="pt-4">
              <Link href="/register">
                <Button size="lg" className="bg-black/40 hover:bg-black/60 text-white border border-white/20 backdrop-blur-md rounded-full px-8 h-14 text-lg group">
                  Get Started 
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="md:w-1/2 relative flex items-center justify-center mt-12 md:mt-0 lg:ml-8 w-full"
            style={{ y: yElement }}
          >
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-[120px] rounded-full pointer-events-none" />
             
             <Hexagon3D 
               size={340} 
               delay={0} 
               primaryColor="#77e4e1" 
               secondaryColor="#a35be1" 
               className="z-20 drop-shadow-[0_30px_60px_rgba(0,0,0,0.5)]" 
             />
             
             <Hexagon3D 
               size={180} 
               delay={1.5} 
               primaryColor="#67b2e8" 
               secondaryColor="#4a9cd4" 
               className="absolute top-[50%] right-[5%] z-10 blur-[1px] opacity-70" 
             />
             
             <Hexagon3D 
               size={140} 
               delay={3} 
               primaryColor="#f359d2" 
               secondaryColor="#b4c9e2" 
               className="absolute bottom-[20%] left-[10%] z-10 blur-[2px] opacity-60" 
             />
              <Hexagon3D 
               size={140} 
               delay={3} 
               primaryColor="#f359d2" 
               secondaryColor="#b4c9e2" 
               className="absolute bottom-[90%] right-[50%] z-10 blur-[2px] opacity-60" 
             />
             
             <Hexagon3D 
               size={100} 
               delay={0.5} 
               primaryColor="#77e4e1" 
               secondaryColor="#67b2e8" 
               className="absolute top-[10%] left-[5%] z-0 blur-[4px] opacity-40" 
             />
              <Hexagon3D 
               size={100} 
               delay={0.5} 
               primaryColor="#77e4e1" 
               secondaryColor="#67b2e8" 
               className="absolute top-[100%] left-[30%] z-0 blur-[1px] opacity-70" 
             />
             
             <Hexagon3D 
               size={120} 
               delay={2.2} 
               primaryColor="#a35be1" 
               secondaryColor="#f359d2" 
               className="absolute bottom-[70%] right-[10%] z-0 blur-[1px] opacity-70" 
             />

             <motion.div 
               animate={{ opacity: [0.2, 0.5, 0.2] }} 
               transition={{ duration: 4, repeat: Infinity }}
               className="absolute inset-0 z-10 pointer-events-none"
             >
               <div className="absolute top-[25%] left-[40%] w-2 h-2 bg-white rounded-full blur-[1px]" />
               <div className="absolute bottom-[30%] right-[35%] w-1.5 h-1.5 bg-blue-300 rounded-full blur-[1px]" />
               <div className="absolute top-[60%] left-[30%] w-1 h-1 bg-purple-300 rounded-full blur-[1px]" />
             </motion.div>
          </motion.div>
        </div>
      </section>

      {/* --- Section 2: About Us --- */}
      <section className="relative w-full py-32 bg-[#0a0f1a] z-10">
        <div className="max-w-7xl mx-auto px-6 relative flex flex-col items-center">
            <motion.div 
               initial={{ opacity:0, y: 30 }}
               whileInView={{ opacity:1, y: 0 }}
               viewport={{ once: true, margin: "-100px" }}
               transition={{ duration: 0.8 }}
               className="text-center"
            >
                <h2 className="text-4xl md:text-6xl font-bold mb-4">
                  AEGIS
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-[#77e4e1] to-[#f359d2] mx-auto rounded-full mb-12"></div>
                
                <div className="grid md:grid-cols-2 gap-16 items-center">
                   <div className="relative h-[400px] flex items-center justify-center">
                       <Hexagon3D size={280} delay={0} className="z-10" />
                       <Hexagon3D size={150} delay={2} className="absolute -left-10 opacity-50 blur-[2px]" />
                       <Hexagon3D size={100} delay={1} className="absolute bottom-10 -right-5 opacity-40 blur-[4px]" />
                   </div>
                   <div className="text-left space-y-6">
                      <h3 className="text-3xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-white to-[#a35be1]">About Us</h3>
                      <p className="text-lg text-white/70 font-light leading-relaxed">
                        Aegis is an end-to-end Privacy Control Platform designed specifically for the Indian DPDP (Digital Personal Data Protection) Act of 2023. We bridge the gap between Data Fiduciaries (organizations) and Data Principals (citizens).
                      </p>
                      <p className="text-lg text-white/70 font-light leading-relaxed">
                        Our goal is simple: eliminate dark patterns, provide total transparency into digital footprints, and help companies build trust while avoiding severe financial penalties through automated verifiable compliance.
                      </p>
                   </div>
                </div>
            </motion.div>
        </div>
      </section>

      {/* --- Section 3: Target Features --- */}
      <section className="relative w-full py-40 bg-gradient-cv">
        <div className="absolute inset-x-0 top-0 pointer-events-none z-10 w-full">
           <WavyTop />
        </div>
        <div className="absolute inset-x-0 bottom-0 pointer-events-none z-10 w-full">
           <WavyBottom />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-20">
            <div className="grid md:grid-cols-3 gap-8 mb-16">
                
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1, duration: 0.6 }}
                  className="bg-white/95 backdrop-blur-xl rounded-2xl p-8 text-black shadow-2xl hover:-translate-y-2 transition-transform duration-300"
                >
                   <h3 className="text-xl font-bold mb-4 text-center">For Organizations</h3>
                   <p className="text-center font-semibold italic text-[#6b41bf] mb-6">
                     "I run a business and collect user data."
                   </p>
                   <p className="text-sm text-gray-600 mb-2 font-bold text-center border-b pb-2">THE DPDP IMPACT</p>
                   <p className="text-sm text-gray-700 leading-relaxed text-center">
                     Under the new 2023 Act, severe penalties await those who mismanage data. Aegis gives you the dashboard to view, map, and audit PII automatically while ensuring your users willingly consent through our unified gateway. 
                   </p>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="bg-white/95 backdrop-blur-xl rounded-2xl p-8 text-black shadow-2xl relative border-2 border-[#77e4e1] hover:-translate-y-2 transition-transform duration-300"
                >
                   <div className="absolute -top-4 -right-4 bg-gradient-to-r from-[#f359d2] to-[#6b41bf] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">Most Popular</div>
                   <h3 className="text-xl font-bold mb-4 text-center">For Citizens</h3>
                   <p className="text-center font-semibold italic text-[#f359d2] mb-6">
                     "I am a user who wants to protect my privacy."
                   </p>
                   <p className="text-sm text-gray-600 mb-2 font-bold text-center border-b pb-2">THE DPDP PASS</p>
                   <p className="text-sm text-gray-700 leading-relaxed text-center">
                     Track exactly who has your data, revoke access with one click, and see a unified view of your digital footprint. Stop wondering if your data is safe — know it is.
                   </p>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="bg-white/95 backdrop-blur-xl rounded-2xl p-8 text-black shadow-2xl hover:-translate-y-2 transition-transform duration-300"
                >
                   <h3 className="text-xl font-bold mb-4 text-center">For Auditors & DPOs</h3>
                   <p className="text-center font-semibold italic text-[#a35be1] mb-6">
                     "I audit compliance and manage legal risk."
                   </p>
                   <p className="text-sm text-gray-600 mb-2 font-bold text-center border-b pb-2">THE DPDP TRAIL</p>
                   <p className="text-sm text-gray-700 leading-relaxed text-center">
                     Stop scrambling for records during an audit. Aegis automatically maintains a verifiable chain of data lifecycle events. Generate reports with a single click.
                   </p>
                </motion.div>

            </div>

            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
               className="text-center"
            >
               <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 shadow-black/20 drop-shadow-lg">
                 "A Unified Ecosystem for India's Digital Future."
               </h2>
               <p className="text-white/80 font-light text-lg">
                 Providing Citizens absolute agency over their data, and businesses absolute compliance certainty.
               </p>
            </motion.div>
        </div>
      </section>

      {/* --- Section 4: Value Proposition --- */}
      <section className="relative w-full py-32 bg-[#0a0f1a] z-10 overflow-hidden">
        
        <Hexagon3D size={400} delay={0} className="absolute -left-40 top-20 opacity-10 blur-xl" />
        <Hexagon3D size={300} delay={2} className="absolute -right-20 bottom-0 opacity-10 blur-xl z-0" />

        <div className="max-w-7xl mx-auto px-6 relative flex flex-col items-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-16 text-center">
              How <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f359d2] to-[#ffc2c3]">Aegis</span> Helps You
            </h2>

            <div className="grid md:grid-cols-3 gap-8 z-20">
                <motion.div 
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: 0.1 }}
                   className="bg-white rounded-2xl p-8 text-black"
                >
                   <h4 className="font-bold text-lg mb-4 text-center border-b pb-3">Automated Verifiable Consents</h4>
                   <p className="text-sm text-gray-600 text-center leading-relaxed">
                     Say goodbye to fragmented logs. We provide a single source of truth for all consent receipts, ensuring you have indisputable proof of exactly what a user agreed to and when.
                   </p>
                </motion.div>

                <motion.div 
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: 0.3 }}
                   className="bg-white rounded-2xl p-8 text-black"
                >
                   <h4 className="font-bold text-lg mb-4 text-center border-b pb-3">Seamless Data Subject Rights</h4>
                   <p className="text-sm text-gray-600 text-center leading-relaxed">
                     Take the manual labor out of DSARs (Data Subject Access Requests). Our platform orchestrates data deletion and export workflows instantly across your linked databases.
                   </p>
                </motion.div>

                <motion.div 
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: 0.5 }}
                   className="bg-white rounded-2xl p-8 text-black"
                >
                   <h4 className="font-bold text-lg mb-4 text-center border-b pb-3">Dynamic Consent Forms</h4>
                   <p className="text-sm text-gray-600 text-center leading-relaxed">
                     Never rely on static legal jargon. We auto-generate contextual, plain-language consent UI flows that adapt dynamically based on the exact PII you request.
                   </p>
                </motion.div>
            </div>
        </div>
      </section>

      {/* --- Footer Section --- */}
      <footer className="relative w-full py-24 bg-gradient-cv text-center overflow-hidden">
        <div className="absolute inset-x-0 top-0 pointer-events-none z-10 w-full">
           <WavyTop />
        </div>
        
        <div className="relative z-20 max-w-4xl mx-auto px-6 mt-12">
            <span className="text-6xl text-white/50 block mb-4">"</span>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 drop-shadow-md">
              Your Data is Your Property.<br/>
              Rent it out, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffc2c3] to-white">don't give it away.</span>
            </h2>
            <p className="text-xl font-medium text-white/90">
              Jaron Lanier, <br/>
              <span className="font-light text-white/70">Silicon Valley pioneer</span>
            </p>
        </div>

        <div className="relative z-20 mt-24 border-t border-white/20 pt-8 flex flex-col md:flex-row justify-center items-center gap-6">
           <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#77e4e1]" />
              <span className="font-bold text-lg">Aegis</span>
           </div>
           <p className="text-sm text-white/60">© 2026 Aegis India. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
