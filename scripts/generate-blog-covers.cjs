const fs = require("fs");
const path = require("path");

const outDir = path.join(__dirname, "../public/assets/blog");
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Common glow and gradient defs
const commonDefs = `
  <defs>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="superGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="22" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <linearGradient id="sunsetGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F99A3C" />
      <stop offset="50%" stop-color="#F26A1F" />
      <stop offset="100%" stop-color="#E8501E" />
    </linearGradient>
    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <linearGradient id="cyanGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
    <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#A855F7" />
      <stop offset="100%" stop-color="#6B21A8" />
    </linearGradient>
    <radialGradient id="bgGlow" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#1E293B" stop-opacity="0.8" />
      <stop offset="70%" stop-color="#0B0F17" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#06080D" />
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1" />
    </pattern>
  </defs>
`;

// 1. Mobile Banking & Fintech (bkash-vs-nagad-business)
const bkashSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />
  
  <!-- Ambient background energy -->
  <circle cx="600" cy="340" r="280" fill="#F26A1F" opacity="0.12" filter="url(#superGlow)" />
  <circle cx="380" cy="300" r="180" fill="#E2136E" opacity="0.10" filter="url(#superGlow)" />
  <circle cx="820" cy="300" r="180" fill="#F7931E" opacity="0.10" filter="url(#superGlow)" />

  <!-- Isometric platform -->
  <g transform="translate(600, 370) scale(1, 0.58)">
    <polygon points="0,-180 340,0 0,180 -340,0" fill="#131B2A" stroke="rgba(242,106,31,0.4)" stroke-width="2" />
    <polygon points="0,-120 220,0 0,120 -220,0" fill="#1A2438" stroke="rgba(6,182,212,0.3)" stroke-width="1.5" />
  </g>

  <!-- Glowing Fintech Shield / Payment Terminal Core -->
  <g transform="translate(600, 270)">
    <!-- Outer energy rings -->
    <circle cx="0" cy="0" r="130" fill="none" stroke="rgba(242,106,31,0.25)" stroke-width="2" stroke-dasharray="12 12" />
    <circle cx="0" cy="0" r="95" fill="none" stroke="rgba(6,182,212,0.4)" stroke-width="1.5" />
    
    <!-- Central holographic fintech shield -->
    <path d="M 0 -65 L 55 -35 L 55 25 C 55 65 0 95 0 95 C 0 95 -55 65 -55 25 L -55 -35 Z" 
          fill="url(#sunsetGrad)" opacity="0.9" filter="url(#glow)" />
    
    <!-- Security checkmark glyph -->
    <path d="M -18 15 L -4 28 L 22 -6" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
  </g>

  <!-- Left Node (bKash Rose Node) -->
  <g transform="translate(360, 320)">
    <circle cx="0" cy="0" r="54" fill="#151C2C" stroke="#E2136E" stroke-width="3" filter="url(#glow)" />
    <circle cx="0" cy="0" r="28" fill="#E2136E" opacity="0.85" />
    <path d="M 0 -12 L 10 12 L -10 12 Z" fill="#FFFFFF" />
    <line x1="54" y1="0" x2="160" y2="-20" stroke="#E2136E" stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
  </g>

  <!-- Right Node (Nagad Orange Node) -->
  <g transform="translate(840, 320)">
    <circle cx="0" cy="0" r="54" fill="#151C2C" stroke="#F7931E" stroke-width="3" filter="url(#glow)" />
    <circle cx="0" cy="0" r="28" fill="#F7931E" opacity="0.85" />
    <circle cx="0" cy="0" r="10" fill="#FFFFFF" />
    <line x1="-54" y1="0" x2="-160" y2="-20" stroke="#F7931E" stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
  </g>

  <!-- Flowing digital transaction beams -->
  <path d="M 150 560 Q 400 480 600 370 T 1050 480" fill="none" stroke="url(#sunsetGrad)" stroke-width="3" opacity="0.45" filter="url(#glow)" />
  <path d="M 200 180 Q 450 250 600 270 T 1000 200" fill="none" stroke="url(#cyanGrad)" stroke-width="2.5" opacity="0.35" filter="url(#glow)" />
</svg>
`;

// 2. Logistics & Delivery Network (pathao-vs-steadfast-vs-redx)
const deliverySvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="600" cy="350" r="320" fill="#0284C7" opacity="0.12" filter="url(#superGlow)" />
  <circle cx="500" cy="280" r="190" fill="#F26A1F" opacity="0.12" filter="url(#superGlow)" />

  <!-- Isometric city logistics highway grid -->
  <g transform="translate(600, 420) scale(1, 0.55)">
    <!-- Circuit road lines -->
    <path d="M -500 -300 L 0 0 L 500 -300 M -500 300 L 0 0 L 500 300" fill="none" stroke="rgba(6,182,212,0.4)" stroke-width="4" filter="url(#glow)" />
    <circle cx="0" cy="0" r="280" fill="none" stroke="rgba(242,106,31,0.3)" stroke-width="2" />
  </g>

  <!-- Central Logistics Hub -->
  <g transform="translate(600, 290)">
    <!-- Hexagonal distribution warehouse hub -->
    <polygon points="0,-70 60,-35 60,35 0,70 -60,35 -60,-35" fill="#131B2A" stroke="url(#sunsetGrad)" stroke-width="3" filter="url(#glow)" />
    <polygon points="0,-45 40,-22 40,22 0,45 -40,22 -40,-22" fill="#1E293B" stroke="#06B6D4" stroke-width="1.5" />
    <circle cx="0" cy="0" r="16" fill="url(#sunsetGrad)" />
  </g>

  <!-- Route Nodes (Distribution Points) -->
  <g transform="translate(320, 240)">
    <circle cx="0" cy="0" r="24" fill="#0B132B" stroke="#EF4444" stroke-width="3" filter="url(#glow)" />
    <circle cx="0" cy="0" r="8" fill="#EF4444" />
    <line x1="24" y1="12" x2="220" y2="40" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="8 6" opacity="0.8" />
  </g>

  <g transform="translate(880, 220)">
    <circle cx="0" cy="0" r="24" fill="#0B132B" stroke="#10B981" stroke-width="3" filter="url(#glow)" />
    <circle cx="0" cy="0" r="8" fill="#10B981" />
    <line x1="-24" y1="14" x2="-220" y2="60" stroke="#10B981" stroke-width="2.5" stroke-dasharray="8 6" opacity="0.8" />
  </g>

  <g transform="translate(420, 440)">
    <circle cx="0" cy="0" r="20" fill="#0B132B" stroke="#F97316" stroke-width="2.5" filter="url(#glow)" />
    <circle cx="0" cy="0" r="6" fill="#F97316" />
    <line x1="16" y1="-12" x2="140" y2="-110" stroke="#F97316" stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
  </g>

  <g transform="translate(780, 450)">
    <circle cx="0" cy="0" r="20" fill="#0B132B" stroke="#06B6D4" stroke-width="2.5" filter="url(#glow)" />
    <circle cx="0" cy="0" r="6" fill="#06B6D4" />
    <line x1="-16" y1="-14" x2="-140" y2="-120" stroke="#06B6D4" stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
  </g>

  <!-- Glowing route pulses -->
  <circle cx="450" cy="270" r="5" fill="#FFFFFF" filter="url(#glow)" />
  <circle cx="760" cy="250" r="5" fill="#FFFFFF" filter="url(#glow)" />
  <circle cx="510" cy="370" r="4" fill="#FFFFFF" filter="url(#glow)" />
</svg>
`;

// 3. Online Income & Growth (how-to-make-money-online-bangladesh & online-income-bangladesh)
const onlineIncomeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="600" cy="320" r="280" fill="#10B981" opacity="0.11" filter="url(#superGlow)" />
  <circle cx="750" cy="260" r="220" fill="#F26A1F" opacity="0.13" filter="url(#superGlow)" />

  <!-- Holographic Growth Chart & Trendlines -->
  <g transform="translate(180, 480)">
    <!-- Base chart grid -->
    <line x1="0" y1="0" x2="840" y2="0" stroke="rgba(255,255,255,0.15)" stroke-width="2" />
    <line x1="0" y1="-80" x2="840" y2="-80" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="4 4" />
    <line x1="0" y1="-160" x2="840" y2="-160" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="4 4" />
    <line x1="0" y1="-240" x2="840" y2="-240" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="4 4" />

    <!-- Area under curve -->
    <path d="M 0 0 L 0 -50 Q 200 -70 380 -150 T 680 -270 L 840 -340 L 840 0 Z" fill="url(#emeraldGrad)" opacity="0.15" />
    
    <!-- Exponential Growth Line -->
    <path d="M 0 -50 Q 200 -70 380 -150 T 680 -270 L 840 -340" fill="none" stroke="url(#emeraldGrad)" stroke-width="6" filter="url(#glow)" />
    
    <!-- Secondary Sunset Trendline -->
    <path d="M 0 -20 Q 240 -40 440 -90 T 740 -190 L 840 -260" fill="none" stroke="url(#sunsetGrad)" stroke-width="3" stroke-dasharray="8 6" opacity="0.8" filter="url(#glow)" />

    <!-- Glowing Milestone Crystals -->
    <circle cx="0" cy="-50" r="8" fill="#10B981" />
    <circle cx="380" cy="-150" r="10" fill="#10B981" filter="url(#glow)" />
    <circle cx="680" cy="-270" r="12" fill="#F99A3C" filter="url(#glow)" />
    <circle cx="840" cy="-340" r="16" fill="#FFFFFF" stroke="#F26A1F" stroke-width="5" filter="url(#superGlow)" />
  </g>

  <!-- Floating Digital Asset / Currency Nodes -->
  <g transform="translate(600, 190)">
    <polygon points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20" fill="#162235" stroke="url(#sunsetGrad)" stroke-width="2.5" filter="url(#glow)" />
    <circle cx="0" cy="0" r="12" fill="url(#sunsetGrad)" />
  </g>

  <g transform="translate(380, 170)">
    <polygon points="0,-30 25,-15 25,15 0,30 -25,15 -25,-15" fill="#131F2E" stroke="#10B981" stroke-width="2" filter="url(#glow)" />
  </g>

  <g transform="translate(820, 160)">
    <polygon points="0,-34 30,-17 30,17 0,34 -30,17 -30,-17" fill="#131F2E" stroke="#06B6D4" stroke-width="2" filter="url(#glow)" />
  </g>
</svg>
`;

// 4. Freelancing & Solo Builder Launchpad (freelancing-shuru-korben-kivabe & 14-day-product-playbook)
const freelancingSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="600" cy="300" r="300" fill="#F26A1F" opacity="0.14" filter="url(#superGlow)" />
  <circle cx="400" cy="360" r="200" fill="#6366F1" opacity="0.10" filter="url(#superGlow)" />

  <!-- Ascending Launchpad Steps -->
  <g transform="translate(300, 460)">
    <!-- Step 1 -->
    <g transform="translate(0, 0)">
      <polygon points="0,0 120,-30 180,-15 60,15" fill="#131B2B" stroke="#6366F1" stroke-width="2" />
      <polygon points="0,0 60,15 60,45 0,30" fill="#0C1320" />
      <polygon points="60,15 180,-15 180,15 60,45" fill="#090E18" />
    </g>
    <!-- Step 2 -->
    <g transform="translate(140, -50)">
      <polygon points="0,0 120,-30 180,-15 60,15" fill="#182338" stroke="#06B6D4" stroke-width="2" />
      <polygon points="0,0 60,15 60,45 0,30" fill="#0E1624" />
      <polygon points="60,15 180,-15 180,15 60,45" fill="#0B111D" />
    </g>
    <!-- Step 3 -->
    <g transform="translate(280, -100)">
      <polygon points="0,0 120,-30 180,-15 60,15" fill="#1E2C44" stroke="#10B981" stroke-width="2" />
      <polygon points="0,0 60,15 60,45 0,30" fill="#121B2B" />
      <polygon points="60,15 180,-15 180,15 60,45" fill="#0D1420" />
    </g>
    <!-- Step 4 (Summit) -->
    <g transform="translate(420, -150)">
      <polygon points="0,0 140,-35 210,-17 70,18" fill="url(#sunsetGrad)" filter="url(#glow)" />
      <polygon points="0,0 70,18 70,55 0,37" fill="#C2410C" />
      <polygon points="70,18 210,-17 210,20 70,55" fill="#9A3412" />
    </g>
  </g>

  <!-- Glowing Rocket Trajectory into Horizon -->
  <g transform="translate(790, 240)">
    <path d="M 0 60 Q 60 0 160 -90" fill="none" stroke="url(#sunsetGrad)" stroke-width="4" filter="url(#superGlow)" />
    <!-- Floating Rocket Core Icon -->
    <g transform="translate(160, -90) rotate(45)">
      <path d="M 0 -35 C 20 -35 25 10 25 35 L -25 35 C -25 10 -20 -35 0 -35 Z" fill="#FFFFFF" filter="url(#glow)" />
      <circle cx="0" cy="-5" r="8" fill="#F26A1F" />
      <path d="M -25 20 L -40 38 L -20 38 Z" fill="#F99A3C" />
      <path d="M 25 20 L 40 38 L 20 38 Z" fill="#F99A3C" />
      <polygon points="0,38 -12,65 0,55 12,65" fill="#EF4444" filter="url(#glow)" />
    </g>
  </g>

  <!-- Glowing milestone beacons -->
  <circle cx="390" cy="450" r="6" fill="#6366F1" filter="url(#glow)" />
  <circle cx="530" cy="400" r="6" fill="#06B6D4" filter="url(#glow)" />
  <circle cx="670" cy="350" r="6" fill="#10B981" filter="url(#glow)" />
</svg>
`;

// 5. SEO & Search Intelligence (seo-basics-2026)
const seoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="580" cy="320" r="300" fill="#EC4899" opacity="0.10" filter="url(#superGlow)" />
  <circle cx="680" cy="280" r="240" fill="#F26A1F" opacity="0.14" filter="url(#superGlow)" />

  <!-- Web Connectivity Hierarchy Nodes -->
  <g transform="translate(600, 320)">
    <!-- Concentric radar scanning circles -->
    <circle cx="0" cy="0" r="220" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1.5" />
    <circle cx="0" cy="0" r="160" fill="none" stroke="rgba(242,106,31,0.25)" stroke-width="1.5" stroke-dasharray="10 8" />
    <circle cx="0" cy="0" r="100" fill="none" stroke="rgba(6,182,212,0.3)" stroke-width="1.5" />

    <!-- Spider crawler lines connecting web nodes -->
    <line x1="-160" y1="-80" x2="0" y2="0" stroke="rgba(242,106,31,0.4)" stroke-width="2" />
    <line x1="160" y1="-70" x2="0" y2="0" stroke="rgba(242,106,31,0.4)" stroke-width="2" />
    <line x1="-120" y1="120" x2="0" y2="0" stroke="rgba(6,182,212,0.4)" stroke-width="2" />
    <line x1="140" y1="110" x2="0" y2="0" stroke="rgba(6,182,212,0.4)" stroke-width="2" />

    <circle cx="-160" cy="-80" r="14" fill="#1E293B" stroke="#F26A1F" stroke-width="3" filter="url(#glow)" />
    <circle cx="160" cy="-70" r="14" fill="#1E293B" stroke="#06B6D4" stroke-width="3" filter="url(#glow)" />
    <circle cx="-120" cy="120" r="12" fill="#1E293B" stroke="#EC4899" stroke-width="2.5" />
    <circle cx="140" cy="110" r="12" fill="#1E293B" stroke="#10B981" stroke-width="2.5" />

    <!-- Giant Holographic 3D Search Lens -->
    <g transform="translate(-30, -20) rotate(-25)">
      <circle cx="0" cy="0" r="75" fill="rgba(14,23,42,0.6)" stroke="url(#sunsetGrad)" stroke-width="8" filter="url(#glow)" />
      <!-- Glass reflection sheen -->
      <path d="M -45 -45 A 65 65 0 0 1 45 -45" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="4" stroke-linecap="round" />
      <line x1="53" y1="53" x2="130" y2="130" stroke="url(#sunsetGrad)" stroke-width="14" stroke-linecap="round" filter="url(#glow)" />
      <!-- Inner search target crosshair -->
      <line x1="-25" y1="0" x2="25" y2="0" stroke="#FFFFFF" stroke-width="3" opacity="0.9" />
      <line x1="0" y1="-25" x2="0" y2="25" stroke="#FFFFFF" stroke-width="3" opacity="0.9" />
      <circle cx="0" cy="0" r="8" fill="url(#sunsetGrad)" />
    </g>
  </g>
</svg>
`;

// 6. React 19 & Modern Tech (react-19-server-components & tailwind-v4-tour)
const react19Svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="600" cy="330" r="290" fill="#0284C7" opacity="0.14" filter="url(#superGlow)" />
  <circle cx="600" cy="330" r="160" fill="#F26A1F" opacity="0.12" filter="url(#superGlow)" />

  <!-- 3D Isometric Server & Cloud Infrastructure Platform -->
  <g transform="translate(600, 330)">
    <!-- React Orbital Ellipses -->
    <g transform="rotate(0)">
      <ellipse cx="0" cy="0" rx="260" ry="90" fill="none" stroke="url(#cyanGrad)" stroke-width="4" opacity="0.8" filter="url(#glow)" />
      <circle cx="260" cy="0" r="10" fill="#38BDF8" filter="url(#glow)" />
    </g>
    <g transform="rotate(60)">
      <ellipse cx="0" cy="0" rx="260" ry="90" fill="none" stroke="url(#cyanGrad)" stroke-width="4" opacity="0.8" filter="url(#glow)" />
      <circle cx="-260" cy="0" r="10" fill="#38BDF8" filter="url(#glow)" />
    </g>
    <g transform="rotate(120)">
      <ellipse cx="0" cy="0" rx="260" ry="90" fill="none" stroke="url(#cyanGrad)" stroke-width="4" opacity="0.8" filter="url(#glow)" />
      <circle cx="260" cy="0" r="10" fill="#38BDF8" filter="url(#glow)" />
    </g>

    <!-- Central Glowing Atomic Core (Server Components) -->
    <circle cx="0" cy="0" r="45" fill="url(#sunsetGrad)" filter="url(#superGlow)" />
    <circle cx="0" cy="0" r="22" fill="#FFFFFF" />

    <!-- Surrounding Server Monolith Pillars -->
    <g transform="translate(-340, -100)">
      <polygon points="0,-40 30,-20 30,20 0,40 -30,20 -30,-20" fill="#131B28" stroke="#38BDF8" stroke-width="2" />
      <circle cx="0" cy="0" r="8" fill="#38BDF8" />
    </g>
    <g transform="translate(340, 100)">
      <polygon points="0,-40 30,-20 30,20 0,40 -30,20 -30,-20" fill="#131B28" stroke="#F26A1F" stroke-width="2" />
      <circle cx="0" cy="0" r="8" fill="#F26A1F" />
    </g>
  </g>
</svg>
`;

// 7. Supabase & Database Security (supabase-rls-patterns)
const supabaseSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${commonDefs}
  <rect width="1200" height="675" fill="url(#bgGlow)" />
  <rect width="1200" height="675" fill="url(#grid)" />

  <circle cx="600" cy="330" r="300" fill="#10B981" opacity="0.14" filter="url(#superGlow)" />
  <circle cx="600" cy="330" r="180" fill="#6366F1" opacity="0.12" filter="url(#superGlow)" />

  <!-- Multi-tenant Database Racks & Security Vault -->
  <g transform="translate(600, 360)">
    <!-- Base Cylindrical Database Stack -->
    <g transform="translate(0, 80)">
      <ellipse cx="0" cy="0" rx="200" ry="50" fill="#152030" stroke="#10B981" stroke-width="2.5" />
      <path d="M -200 0 L -200 40 A 200 50 0 0 0 200 40 L 200 0" fill="#0F1724" stroke="#10B981" stroke-width="2.5" />
    </g>
    <g transform="translate(0, 0)">
      <ellipse cx="0" cy="0" rx="200" ry="50" fill="#1A273C" stroke="#10B981" stroke-width="2.5" />
      <path d="M -200 0 L -200 40 A 200 50 0 0 0 200 40 L 200 0" fill="#131D2D" stroke="#10B981" stroke-width="2.5" />
    </g>
    <g transform="translate(0, -80)">
      <ellipse cx="0" cy="0" rx="200" ry="50" fill="#203049" stroke="#10B981" stroke-width="2.5" />
      <path d="M -200 0 L -200 40 A 200 50 0 0 0 200 40 L 200 0" fill="#172335" stroke="#10B981" stroke-width="2.5" />
    </g>

    <!-- Glowing Cryptographic Security Vault Padlock -->
    <g transform="translate(0, -110)">
      <!-- Padlock Shackle -->
      <path d="M -40 -30 C -40 -75 40 -75 40 -30 L 40 0 L -40 0 Z" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" filter="url(#glow)" />
      <!-- Padlock Body -->
      <rect x="-65" y="0" width="130" height="105" rx="22" fill="url(#emeraldGrad)" stroke="#34D399" stroke-width="4" filter="url(#glow)" />
      <!-- Keyhole -->
      <circle cx="0" cy="42" r="14" fill="#0B1320" />
      <polygon points="-8,48 8,48 12,74 -12,74" fill="#0B1320" />
    </g>
  </g>

  <!-- Laser Beam Security Gates -->
  <line x1="240" y1="200" x2="240" y2="480" stroke="#10B981" stroke-width="3" filter="url(#glow)" opacity="0.6" />
  <line x1="960" y1="200" x2="960" y2="480" stroke="#10B981" stroke-width="3" filter="url(#glow)" opacity="0.6" />
  <circle cx="240" cy="200" r="10" fill="#10B981" />
  <circle cx="960" cy="200" r="10" fill="#10B981" />
</svg>
`;

// Save all SVGs
const files = {
  "bkash-vs-nagad-business.svg": bkashSvg,
  "pathao-vs-steadfast-vs-redx.svg": deliverySvg,
  "how-to-make-money-online-bangladesh.svg": onlineIncomeSvg,
  "online-income-bangladesh.svg": onlineIncomeSvg,
  "freelancing-shuru-korben-kivabe.svg": freelancingSvg,
  "14-day-product-playbook.svg": freelancingSvg,
  "seo-basics-2026.svg": seoSvg,
  "react-19-server-components.svg": react19Svg,
  "tailwind-v4-tour.svg": react19Svg,
  "supabase-rls-patterns.svg": supabaseSvg,
  "default-cover.svg": onlineIncomeSvg,
};

for (const [filename, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, filename), content.trim());
  console.log("Wrote:", filename);
}
