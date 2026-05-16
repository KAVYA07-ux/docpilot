import { UploadCloud, BarChart3, MessageSquare, Presentation } from "lucide-react";
import { LoginButton } from "@/components/auth/LoginButton";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full gap-12 mt-10">
      
      {/* Hero Section */}
      <div className="text-center max-w-3xl space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border-primary/30 text-primary-light text-sm font-medium mb-4">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          DocPilot v1.0
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
          Sales Intelligence, <br />
          <span className="text-gradient">Automated.</span>
        </h1>
        <p className="text-gray-400 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
          Upload your regional sales spreadsheets. Instantly get interactive dashboards, AI-driven insights, and ready-to-present PowerPoint exports.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full mt-8">
        {[
          {
            title: "Smart Uploads",
            description: "Drag and drop Excel or CSV files. We automatically parse and structure your regional data.",
            icon: UploadCloud,
            color: "text-blue-400",
            bg: "bg-blue-400/10",
          },
          {
            title: "Dynamic Dashboards",
            description: "View top performing zones, historical trends, and complete regional breakdowns instantly.",
            icon: BarChart3,
            color: "text-purple-400",
            bg: "bg-purple-400/10",
          },
          {
            title: "AI Analysis",
            description: "Ask questions like 'Which zone grew the most?' and get instant, accurate answers.",
            icon: MessageSquare,
            color: "text-pink-400",
            bg: "bg-pink-400/10",
          },
          {
            title: "1-Click Presentations",
            description: "Export your dashboards and AI insights directly into a formatted PowerPoint.",
            icon: Presentation,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
          }
        ].map((feature, i) => (
          <div key={i} className="glass-panel p-6 flex flex-col gap-4 items-start group">
            <div className={`p-3 rounded-xl ${feature.bg} ${feature.color} border border-white/5 group-hover:scale-110 transition-transform`}>
              <feature.icon className="w-6 h-6" />
            </div>
            <h3 className="font-outfit text-xl font-semibold text-white">{feature.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* CTA Placeholder */}
      <div className="mt-12 glass-panel p-8 w-full max-w-3xl text-center flex flex-col items-center justify-center gap-6 border-primary/20 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary rounded-full blur-[100px] opacity-30"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary rounded-full blur-[100px] opacity-20"></div>
        
        <h2 className="text-2xl font-outfit font-bold relative z-10 text-white">Ready to streamline your sales data?</h2>
        <p className="text-gray-400 relative z-10">Sign in with your Google account to access your regional dashboard.</p>
        <LoginButton className="relative z-10 px-8 py-3 rounded-full bg-white text-black font-semibold shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] transition-all hover:scale-105">
          Get Started
        </LoginButton>
      </div>

    </div>
  );
}
