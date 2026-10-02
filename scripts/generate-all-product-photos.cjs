const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const OUTPUT_DIR = path.resolve(__dirname, '../public/assets/products');
const TMP_DIR = path.resolve(__dirname, '../.tmp_renders');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function renderHtmlToImage(htmlContent, outputJpgPath) {
  const rand = Math.random().toString(36).substring(2, 9);
  const tmpHtml = path.join(TMP_DIR, `temp_${rand}.html`);
  const tmpPng = path.join(TMP_DIR, `temp_${rand}.png`);

  fs.writeFileSync(tmpHtml, htmlContent);

  try {
    execSync(
      `"${CHROME_PATH}" --headless --disable-gpu --hide-scrollbars --window-size=1200,675 --screenshot="${tmpPng}" "file://${tmpHtml}"`,
      { stdio: 'pipe' }
    );
    execSync(
      `sips -s format jpeg -s formatOptions 94 "${tmpPng}" --out "${outputJpgPath}"`,
      { stdio: 'pipe' }
    );
    console.log(`✓ Rendered: ${path.basename(outputJpgPath)}`);
  } catch (err) {
    console.error(`Error rendering ${outputJpgPath}:`, err.message);
  } finally {
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

// 1. Startup Pitch Deck Kit (Templates)
const pitchDeckHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 60% 20%, #1c152a 0%, #0d0c16 55%, #050508 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .grid-floor {
    position: absolute;
    inset: 0;
    background-image: 
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 36px 36px;
    perspective: 800px;
    transform: rotateX(60deg) translateY(120px) scale(2.2);
    opacity: 0.4;
  }
  .glow-light {
    position: absolute;
    width: 750px;
    height: 600px;
    background: radial-gradient(circle, rgba(255, 115, 0, 0.18) 0%, rgba(245, 158, 11, 0.05) 50%, transparent 70%);
    top: -150px;
    right: 80px;
    filter: blur(75px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 1200px;
  }
  .slide-back-left {
    position: absolute;
    width: 490px;
    height: 310px;
    left: 40px;
    top: 65px;
    background: linear-gradient(145deg, #111827, #0b0f19);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 20px;
    padding: 26px;
    transform: rotateY(18deg) rotateX(8deg) rotateZ(-6deg) translateZ(-60px);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.75);
    opacity: 0.88;
  }
  .slide-back-right {
    position: absolute;
    width: 510px;
    height: 320px;
    right: 50px;
    top: 55px;
    background: linear-gradient(145deg, #131a2c, #0d121f);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 20px;
    padding: 26px;
    transform: rotateY(-18deg) rotateX(10deg) rotateZ(5deg) translateZ(-50px);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.75);
    opacity: 0.9;
  }
  .slide-main {
    position: absolute;
    width: 660px;
    height: 400px;
    background: linear-gradient(145deg, #151e36 0%, #0a0e1a 100%);
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 24px;
    padding: 32px 36px;
    transform: translateZ(70px) translateY(-10px);
    box-shadow: 
      0 40px 80px -15px rgba(0, 0, 0, 0.9),
      0 0 50px rgba(255, 115, 0, 0.18),
      inset 0 1px 1px rgba(255, 255, 255, 0.3);
    z-index: 10;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .sheen {
    position: absolute;
    top: 0; left: 0; right: 0; height: 160px;
    background: linear-gradient(120deg, rgba(255,255,255,0.08) 0%, transparent 60%);
    border-radius: 24px 24px 0 0;
    pointer-events: none;
  }
  .badge-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
    z-index: 2;
  }
  .badge {
    background: linear-gradient(135deg, rgba(255, 107, 0, 0.25), rgba(245, 158, 11, 0.15));
    border: 1px solid rgba(255, 107, 0, 0.5);
    color: #ff9d54;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    padding: 6px 14px;
    border-radius: 100px;
  }
  .slide-num {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 700;
    letter-spacing: 1px;
  }
  .slide-title {
    font-size: 34px;
    font-weight: 800;
    color: #ffffff;
    line-height: 1.15;
    letter-spacing: -0.5px;
  }
  .slide-title span {
    background: linear-gradient(135deg, #ff7a18, #ffb347);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .slide-sub {
    font-size: 13px;
    color: #94a3b8;
    margin-top: 6px;
  }
  .metrics-row {
    display: flex;
    gap: 16px;
    margin-top: 20px;
  }
  .metric-card {
    flex: 1;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 14px;
    padding: 16px;
    backdrop-filter: blur(8px);
  }
  .metric-label {
    font-size: 11px;
    text-transform: uppercase;
    color: #94a3b8;
    font-weight: 600;
    letter-spacing: 0.5px;
  }
  .metric-val {
    font-size: 26px;
    font-weight: 800;
    color: #fff;
    margin-top: 4px;
  }
  .metric-growth {
    font-size: 11px;
    color: #10b981;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-top: 4px;
  }
  .chart-box {
    margin-top: 18px;
    height: 72px;
    display: flex;
    align-items: flex-end;
    gap: 12px;
    padding-bottom: 6px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  .chart-bar-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    justify-content: flex-end;
  }
  .bar {
    width: 100%;
    border-radius: 6px 6px 2px 2px;
    background: linear-gradient(180deg, #ff8a3d, #ea580c);
  }
  .bar-label {
    font-size: 10px;
    color: #64748b;
    margin-top: 6px;
    font-weight: 600;
  }
  .tools-pill {
    position: absolute;
    bottom: 22px;
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(15, 23, 42, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    padding: 10px 24px;
    border-radius: 100px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
    z-index: 20;
  }
  .tool-tag {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 700;
    color: #e2e8f0;
  }
  .tool-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
</style>
</head>
<body>
  <div class="grid-floor"></div>
  <div class="glow-light"></div>
  <div class="stage">
    <div class="slide-back-left">
      <div style="font-size: 10px; color: #ff8a3d; font-weight: 700; text-transform: uppercase;">02 // The Problem</div>
      <div style="font-size: 20px; font-weight: 800; margin-top: 8px; color: #fff;">Market Disconnect & Inefficiency</div>
      <div style="margin-top: 20px; display: flex; flex-direction: column; gap: 12px;">
        <div style="background: rgba(255,255,255,0.04); padding: 12px 14px; border-radius: 10px; font-size: 12px; color: #cbd5e1; border-left: 3px solid #ef4444;">
          73% of founders waste 20+ hrs manual slide formatting
        </div>
        <div style="background: rgba(255,255,255,0.04); padding: 12px 14px; border-radius: 10px; font-size: 12px; color: #cbd5e1; border-left: 3px solid #f59e0b;">
          Inconsistent design dilutes investor pitch traction
        </div>
      </div>
    </div>
    <div class="slide-back-right">
      <div style="font-size: 10px; color: #38bdf8; font-weight: 700; text-transform: uppercase;">05 // Market Opportunity</div>
      <div style="font-size: 20px; font-weight: 800; margin-top: 8px; color: #fff;">$14.2B Global TAM</div>
      <div style="display: flex; gap: 10px; margin-top: 20px;">
        <div style="flex:1; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 12px; padding: 14px; text-align: center;">
          <div style="font-size: 10px; color: #7dd3fc; font-weight: 700;">TAM</div>
          <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">$14.2B</div>
        </div>
        <div style="flex:1; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 14px; text-align: center;">
          <div style="font-size: 10px; color: #94a3b8; font-weight: 700;">SAM</div>
          <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">$3.8B</div>
        </div>
        <div style="flex:1; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 14px; text-align: center;">
          <div style="font-size: 10px; color: #94a3b8; font-weight: 700;">SOM</div>
          <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">$480M</div>
        </div>
      </div>
    </div>
    <div class="slide-main">
      <div class="sheen"></div>
      <div class="badge-row">
        <div class="badge">Investor Ready</div>
        <div class="slide-num">SLIDE 04 / 24 · TRACTION & REVENUE</div>
      </div>
      <div>
        <h2 class="slide-title">Accelerating <span>MoM Growth</span></h2>
        <p class="slide-sub">Demonstrating product-market fit with high enterprise net retention</p>
      </div>
      <div class="metrics-row">
        <div class="metric-card">
          <div class="metric-label">Annual Recurring Revenue</div>
          <div class="metric-val">$2.84M</div>
          <div class="metric-growth">▲ +340% YoY</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Net Dollar Retention</div>
          <div class="metric-val">142%</div>
          <div class="metric-growth">▲ Top Decile</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Gross Margin</div>
          <div class="metric-val">87.5%</div>
          <div class="metric-growth">▲ Software Tier</div>
        </div>
      </div>
      <div class="chart-box">
        <div class="chart-bar-wrap"><div class="bar" style="height: 25%; opacity: 0.6;"></div><span class="bar-label">Q1</span></div>
        <div class="chart-bar-wrap"><div class="bar" style="height: 42%; opacity: 0.72;"></div><span class="bar-label">Q2</span></div>
        <div class="chart-bar-wrap"><div class="bar" style="height: 64%; opacity: 0.85;"></div><span class="bar-label">Q3</span></div>
        <div class="chart-bar-wrap"><div class="bar" style="height: 86%; opacity: 0.95;"></div><span class="bar-label">Q4</span></div>
        <div class="chart-bar-wrap"><div class="bar" style="height: 100%; box-shadow: 0 0 18px rgba(255,107,0,0.6);"></div><span class="bar-label">Q5 (Est)</span></div>
      </div>
    </div>
    <div class="tools-pill">
      <div class="tool-tag"><span class="tool-dot" style="background:#f24e1e;"></span> Figma (.fig)</div>
      <div style="width:1px; height:12px; background:rgba(255,255,255,0.2);"></div>
      <div class="tool-tag"><span class="tool-dot" style="background:#ea580c;"></span> PowerPoint (.pptx)</div>
      <div style="width:1px; height:12px; background:rgba(255,255,255,0.2);"></div>
      <div class="tool-tag"><span class="tool-dot" style="background:#3b82f6;"></span> Google Slides</div>
      <div style="width:1px; height:12px; background:rgba(255,255,255,0.2);"></div>
      <div class="tool-tag" style="color: #ff8a3d;">★ 24 Investor Slides</div>
    </div>
  </div>
</body>
</html>`;

// 2. 100 AI Prompt Library (Prompts)
const promptLibraryHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #221232 0%, #0e0918 55%, #050309 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-purple {
    position: absolute;
    width: 750px;
    height: 650px;
    background: radial-gradient(circle, rgba(217, 70, 239, 0.2) 0%, rgba(168, 85, 247, 0.06) 50%, transparent 70%);
    top: -150px;
    left: 225px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 1200px;
  }
  .card-left {
    position: absolute;
    width: 390px;
    height: 380px;
    left: 65px;
    top: 85px;
    background: linear-gradient(145deg, #170e28, #0e081a);
    border: 1px solid rgba(217, 70, 239, 0.28);
    border-radius: 20px;
    padding: 26px;
    transform: rotateY(20deg) rotateZ(-4deg) translateZ(-40px);
    box-shadow: 0 30px 60px rgba(0,0,0,0.75);
    opacity: 0.88;
  }
  .card-right {
    position: absolute;
    width: 390px;
    height: 380px;
    right: 65px;
    top: 85px;
    background: linear-gradient(145deg, #170e28, #0e081a);
    border: 1px solid rgba(168, 85, 247, 0.28);
    border-radius: 20px;
    padding: 26px;
    transform: rotateY(-20deg) rotateZ(4deg) translateZ(-40px);
    box-shadow: 0 30px 60px rgba(0,0,0,0.75);
    opacity: 0.88;
  }
  .main-terminal {
    position: absolute;
    width: 690px;
    height: 440px;
    background: linear-gradient(160deg, #1a122a 0%, #0d0817 100%);
    border: 1px solid rgba(217, 70, 239, 0.45);
    border-radius: 24px;
    padding: 28px 32px;
    transform: translateZ(60px);
    box-shadow: 
      0 40px 80px -20px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(217, 70, 239, 0.2),
      inset 0 1px 1px rgba(255, 255, 255, 0.25);
    z-index: 10;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .term-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 16px;
  }
  .dots { display: flex; gap: 7px; }
  .dot { width: 11px; height: 11px; border-radius: 50%; }
  .term-title {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.5px;
    color: #e879f9;
    text-transform: uppercase;
  }
  .model-pill {
    background: rgba(217, 70, 239, 0.18);
    border: 1px solid rgba(217, 70, 239, 0.4);
    color: #f5d0fe;
    font-size: 10px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 100px;
  }
  .prompt-box {
    margin-top: 14px;
    background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 20px 22px;
    font-family: ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace;
    font-size: 12px;
    line-height: 1.7;
    color: #cbd5e1;
  }
  .p-var { color: #f472b6; font-weight: 700; }
  .p-str { color: #a7f3d0; }
  .p-key { color: #38bdf8; }
  .p-comment { color: #94a3b8; font-style: italic; }
  .stats-grid {
    display: flex;
    gap: 12px;
    margin-top: 14px;
  }
  .stat-pill {
    flex: 1;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 10px 14px;
  }
  .stat-label { font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600; }
  .stat-val { font-size: 16px; font-weight: 800; color: #fff; margin-top: 2px; }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(24, 17, 38, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(217, 70, 239, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #fdf4ff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="glow-purple"></div>
  <div class="stage">
    <div class="card-left">
      <div style="font-size: 10px; color: #c084fc; font-weight: 700; text-transform: uppercase;">CATEGORY // MARKETING</div>
      <div style="font-size: 18px; font-weight: 800; color: #fff; margin-top: 8px;">Viral Copywriting Engine</div>
      <div style="margin-top: 18px; font-size: 11px; color: #cbd5e1; line-height: 1.7; font-family: monospace;">
        Prompt #028<br>
        Framework: AIDA + PAS Hybrid<br>
        Target CTR: > 6.4%<br>
        Models: GPT-4o & Claude 3.5<br>
        Avg Output: 1,840 Tokens
      </div>
    </div>
    <div class="card-right">
      <div style="font-size: 10px; color: #38bdf8; font-weight: 700; text-transform: uppercase;">CATEGORY // CODE & ARCH</div>
      <div style="font-size: 18px; font-weight: 800; color: #fff; margin-top: 8px;">Full-Stack Schema Architect</div>
      <div style="margin-top: 18px; font-size: 11px; color: #cbd5e1; line-height: 1.7; font-family: monospace;">
        Prompt #064<br>
        Role: Principal Cloud Architect<br>
        Generates: Prisma / Supabase RLS<br>
        Accuracy: 99.4% Verified<br>
        Latency: 1.2s Response
      </div>
    </div>
    <div class="main-terminal">
      <div class="term-header">
        <div class="dots">
          <div class="dot" style="background:#ef4444;"></div>
          <div class="dot" style="background:#f59e0b;"></div>
          <div class="dot" style="background:#10b981;"></div>
        </div>
        <div class="term-title">LLM PROMPT ARCHIVE // MASTER DIRECTORY</div>
        <div class="model-pill">GPT-4o · Claude 3.5 · Gemini</div>
      </div>
      <div class="prompt-box">
        <span class="p-comment">// Prompt 01: High-Conversion SaaS Onboarding Flow</span><br>
        <span class="p-key">act_as:</span> <span class="p-str">"Head of Product Growth & Retention"</span><br>
        <span class="p-key">context:</span> <span class="p-str">"B2B SaaS with 3-minute self-serve activation"</span><br>
        <span class="p-key">directives:</span> [<br>
        &nbsp;&nbsp;<span class="p-str">"Generate 4 micro-moments reducing time-to-value under 60s"</span>,<br>
        &nbsp;&nbsp;<span class="p-str">"Output interactive checklist UX copy + transactional email hooks"</span><br>
        ]<br>
        <span class="p-var">temperature:</span> 0.2 &nbsp;|&nbsp; <span class="p-var">top_p:</span> 0.95
      </div>
      <div class="stats-grid">
        <div class="stat-pill">
          <div class="stat-label">Prompt Count</div>
          <div class="stat-val" style="color: #e879f9;">100 Tested</div>
        </div>
        <div class="stat-pill">
          <div class="stat-label">Success Rate</div>
          <div class="stat-val" style="color: #34d399;">99.4%</div>
        </div>
        <div class="stat-pill">
          <div class="stat-label">Supported Models</div>
          <div class="stat-val" style="font-size: 13px; margin-top: 5px;">ChatGPT, Claude, Gemini</div>
        </div>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#d946ef;">✦</span> 100 Production-Grade Prompts · Copy-Paste Markdown & Notion Included
    </div>
  </div>
</body>
</html>`;

// 3. Brand Identity Pack (Templates)
const brandIdentityHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #261c14 0%, #120e0a 55%, #070504 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(245, 158, 11, 0.08) 1px, transparent 1px);
    background-size: 28px 28px;
    opacity: 0.6;
  }
  .glow-amber {
    position: absolute;
    width: 750px;
    height: 600px;
    background: radial-gradient(circle, rgba(245, 158, 11, 0.18) 0%, rgba(217, 119, 6, 0.05) 50%, transparent 70%);
    top: -150px;
    right: 200px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 1200px;
  }
  .booklet {
    position: absolute;
    width: 780px;
    height: 420px;
    background: #14110e;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 20px;
    box-shadow: 0 40px 80px -15px rgba(0, 0, 0, 0.95), 0 0 45px rgba(245, 158, 11, 0.14);
    display: flex;
    overflow: hidden;
    transform: translateY(-10px) rotateX(6deg);
    z-index: 5;
  }
  .booklet-left {
    flex: 1;
    background: #171310;
    padding: 36px;
    border-right: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .booklet-right {
    flex: 1;
    background: #120f0d;
    padding: 36px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .biz-card-1 {
    position: absolute;
    width: 290px;
    height: 170px;
    left: 70px;
    bottom: 50px;
    background: linear-gradient(135deg, #201a15 0%, #110e0c 100%);
    border: 1px solid rgba(245, 158, 11, 0.45);
    border-radius: 14px;
    padding: 22px;
    transform: rotateZ(-8deg) rotateY(15deg) translateZ(80px);
    box-shadow: 0 25px 50px rgba(0,0,0,0.85), 0 0 25px rgba(245, 158, 11, 0.22);
    z-index: 15;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .color-swatches {
    position: absolute;
    right: 65px;
    bottom: 50px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 15;
    transform: rotateZ(6deg) rotateY(-15deg) translateZ(80px);
  }
  .swatch {
    width: 230px;
    height: 52px;
    border-radius: 12px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 15px 30px rgba(0,0,0,0.75);
    border: 1px solid rgba(255,255,255,0.15);
  }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(23, 19, 16, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(245, 158, 11, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #fef3c7;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-amber"></div>
  <div class="stage">
    <div class="booklet">
      <div class="booklet-left">
        <div>
          <div style="font-size: 11px; font-weight: 700; letter-spacing: 1.5px; color: #f59e0b; text-transform: uppercase;">BRAND GUIDELINES // v3.0</div>
          <div style="font-size: 24px; font-weight: 800; color: #fff; margin-top: 6px;">Geometry & Golden Ratio</div>
        </div>
        <div style="width: 100%; height: 160px; display: flex; align-items: center; justify-content: center; position: relative;">
          <svg width="220" height="150" viewBox="0 0 220 150">
            <circle cx="110" cy="75" r="60" fill="none" stroke="rgba(245, 158, 11, 0.25)" stroke-dasharray="4 4" />
            <circle cx="110" cy="75" r="40" fill="none" stroke="rgba(245, 158, 11, 0.4)" />
            <circle cx="110" cy="75" r="20" fill="none" stroke="rgba(245, 158, 11, 0.6)" />
            <line x1="20" y1="75" x2="200" y2="75" stroke="rgba(255,255,255,0.15)" />
            <line x1="110" y1="10" x2="110" y2="140" stroke="rgba(255,255,255,0.15)" />
            <path d="M 85 45 L 85 105 L 135 45 L 135 105" fill="none" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <div style="font-size: 11px; color: #a8a29e; display: flex; justify-content: space-between;">
          <span>Clearspace: 2.5x</span>
          <span>Minimum Print: 16mm</span>
        </div>
      </div>
      <div class="booklet-right">
        <div>
          <div style="font-size: 11px; font-weight: 700; letter-spacing: 1.5px; color: #f59e0b; text-transform: uppercase;">TYPOGRAPHY HIERARCHY</div>
          <div style="font-size: 24px; font-weight: 800; color: #fff; margin-top: 6px;">Aeonik Pro Display</div>
        </div>
        <div style="margin-top: 14px; background: rgba(255,255,255,0.03); padding: 18px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.06);">
          <div style="font-size: 28px; font-weight: 800; color: #fff; letter-spacing: -0.5px;">Aa Bb Gg 123</div>
          <div style="font-size: 12px; color: #d6d3d1; margin-top: 8px; line-height: 1.5;">
            Primary headline font for impactful digital branding, pitch decks & luxury identity.
          </div>
        </div>
        <div style="font-size: 11px; color: #a8a29e; display: flex; justify-content: space-between;">
          <span>Weights: Regular · Semi · Bold</span>
          <span>Web & Desktop License</span>
        </div>
      </div>
    </div>
    <div class="biz-card-1">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 18px; font-weight: 900; letter-spacing: 1px; color: #f59e0b;">NEXNISH</span>
        <span style="font-size: 9px; color: #78716c; text-transform: uppercase;">STUDIO EDITION</span>
      </div>
      <div>
        <div style="font-size: 14px; font-weight: 700; color: #fff;">Brand Identity System</div>
        <div style="font-size: 10px; color: #a8a29e; margin-top: 2px;">Figma · Illustrator · Social Kits</div>
      </div>
    </div>
    <div class="color-swatches">
      <div class="swatch" style="background: #090d16;">
        <span style="font-size: 11px; font-weight: 700; color: #fff;">Obsidian Black</span>
        <span style="font-size: 10px; color: #94a3b8; font-family: monospace;">#090D16</span>
      </div>
      <div class="swatch" style="background: #ff5a1f;">
        <span style="font-size: 11px; font-weight: 800; color: #fff;">Sunset Blaze</span>
        <span style="font-size: 10px; color: #fed7aa; font-family: monospace;">#FF5A1F</span>
      </div>
      <div class="swatch" style="background: #f59e0b;">
        <span style="font-size: 11px; font-weight: 800; color: #1c1917;">Warm Amber</span>
        <span style="font-size: 10px; color: #451a03; font-family: monospace;">#F59E0B</span>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#f59e0b;">✦</span> Complete Brand Kit · Logo Grid, Type, Social Banners & Guidelines
    </div>
  </div>
</body>
</html>`;

// 4. React Boilerplate Pro (Scripts)
const reactBoilerplateHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #17223b 0%, #0a0f1c 55%, #05070d 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-cyan {
    position: absolute;
    width: 750px;
    height: 600px;
    background: radial-gradient(circle, rgba(14, 165, 233, 0.18) 0%, rgba(56, 189, 248, 0.05) 50%, transparent 70%);
    top: -150px;
    left: 225px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .code-window {
    width: 880px;
    height: 480px;
    background: #090d16;
    border: 1px solid rgba(56, 189, 248, 0.38);
    border-radius: 22px;
    box-shadow: 
      0 40px 90px -20px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(14, 165, 233, 0.2),
      inset 0 1px 1px rgba(255, 255, 255, 0.18);
    display: flex;
    overflow: hidden;
    position: relative;
    z-index: 10;
  }
  .sidebar {
    width: 220px;
    background: #06090f;
    border-right: 1px solid rgba(255, 255, 255, 0.08);
    padding: 22px 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 11px;
    color: #94a3b8;
  }
  .file-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
  }
  .file-active {
    background: rgba(14, 165, 233, 0.15);
    color: #38bdf8;
    font-weight: 700;
  }
  .editor {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #090d16;
  }
  .editor-header {
    height: 46px;
    background: #070a12;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
  }
  .dots { display: flex; gap: 7px; }
  .dot { width: 11px; height: 11px; border-radius: 50%; }
  .code-body {
    flex: 1;
    padding: 22px 26px;
    font-family: ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace;
    font-size: 12px;
    line-height: 1.65;
    color: #e2e8f0;
    overflow: hidden;
  }
  .terminal-bar {
    height: 105px;
    background: #05070c;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 14px 22px;
    font-family: ui-monospace, monospace;
    font-size: 11px;
    color: #94a3b8;
    line-height: 1.6;
  }
  .c-kw { color: #f43f5e; font-weight: 600; }
  .c-fn { color: #38bdf8; font-weight: 600; }
  .c-str { color: #34d399; }
  .c-type { color: #fbbf24; }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(10, 14, 24, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(56, 189, 248, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #f0f9ff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="glow-cyan"></div>
  <div class="stage">
    <div class="code-window">
      <div class="sidebar">
        <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">PROJECT EXPLORER</div>
        <div class="file-item">📁 src/routes</div>
        <div class="file-item">📁 src/components/ui</div>
        <div class="file-item file-active">📄 checkout.server.ts</div>
        <div class="file-item">📄 supabase.client.ts</div>
        <div class="file-item">📄 tailwind.config.ts</div>
        <div class="file-item">📄 vite.config.ts</div>
      </div>
      <div class="editor">
        <div class="editor-header">
          <div class="dots">
            <div class="dot" style="background:#ef4444;"></div>
            <div class="dot" style="background:#f59e0b;"></div>
            <div class="dot" style="background:#10b981;"></div>
          </div>
          <div style="font-size: 11px; color: #94a3b8; font-weight: 600;">checkout.server.ts — NexNish React Pro</div>
          <div style="font-size: 10px; color: #38bdf8; background: rgba(56, 189, 248, 0.15); padding: 3px 8px; border-radius: 6px;">TypeScript 5.8</div>
        </div>
        <div class="code-body">
          <span class="c-kw">import</span> { createServerFn } <span class="c-kw">from</span> <span class="c-str">"@tanstack/react-start"</span>;<br>
          <span class="c-kw">import</span> { stripe } <span class="c-kw">from</span> <span class="c-str">"@/lib/stripe"</span>;<br><br>
          <span class="c-kw">export const</span> <span class="c-fn">createSubscriptionSession</span> = <span class="c-fn">createServerFn</span>()<br>
          &nbsp;&nbsp;.<span class="c-fn">handler</span>(<span class="c-kw">async</span> ({ <span class="c-type">userId</span>, <span class="c-type">priceId</span> }) => {<br>
          &nbsp;&nbsp;&nbsp;&nbsp;<span class="c-kw">const</span> session = <span class="c-kw">await</span> stripe.checkout.sessions.<span class="c-fn">create</span>({<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;customer_email: user.email,<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;payment_method_types: [<span class="c-str">"card"</span>, <span class="c-str">"bkash"</span>],<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;line_items: [{ price: priceId, quantity: 1 }],<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;mode: <span class="c-str">"subscription"</span>,<br>
          &nbsp;&nbsp;&nbsp;&nbsp;});<br>
          &nbsp;&nbsp;&nbsp;&nbsp;<span class="c-kw">return</span> { checkoutUrl: session.url };<br>
          &nbsp;&nbsp;});
        </div>
        <div class="terminal-bar">
          <span style="color:#10b981;">▲ Vite v6.1.0</span> <span style="color:#fff;">ready in 142 ms</span><br>
          <span style="color:#38bdf8;">➜ Local:</span> http://localhost:3000/ &nbsp;|&nbsp; <span style="color:#34d399;">✓ Supabase Auth: Connected</span><br>
          <span style="color:#a855f7;">➜ Stripe Billing:</span> Webhooks live & verified &nbsp;|&nbsp; <span style="color:#f59e0b;">✓ Tailwind v4 CSS Ready</span>
        </div>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#38bdf8;">⚡</span> React 19 Starter · Vite 6 + Tailwind v4 + Supabase Auth + Stripe Billing
    </div>
  </div>
</body>
</html>`;

// 5. The Freelancer Handbook (E-books) - Improved balanced composition & 3D spine
const freelancerHandbookHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 45% 20%, #15291f 0%, #0a1410 55%, #040806 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-emerald {
    position: absolute;
    width: 750px;
    height: 600px;
    background: radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, rgba(5, 150, 105, 0.05) 50%, transparent 70%);
    top: -150px;
    left: 200px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 1200px;
  }
  /* 3D Hardcover Book */
  .book-container {
    position: absolute;
    left: 100px;
    width: 380px;
    height: 480px;
    transform: rotateY(-18deg) rotateX(8deg) translateY(-10px);
    transform-style: preserve-3d;
    box-shadow: 
      0 40px 80px -15px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(16, 185, 129, 0.16);
    border-radius: 8px 18px 18px 8px;
    z-index: 10;
  }
  .book-cover {
    width: 100%;
    height: 100%;
    background: linear-gradient(145deg, #0e2018 0%, #06120d 100%);
    border: 2px solid rgba(16, 185, 129, 0.4);
    border-radius: 8px 18px 18px 8px;
    padding: 42px 34px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    box-shadow: inset 6px 0 15px rgba(0,0,0,0.7);
  }
  .book-pre {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #34d399;
    font-family: -apple-system, sans-serif;
  }
  .book-title {
    font-size: 38px;
    font-weight: 900;
    line-height: 1.1;
    color: #ffffff;
    letter-spacing: -0.5px;
    margin-top: 14px;
    font-family: "Georgia", serif;
  }
  .book-title span {
    background: linear-gradient(135deg, #34d399 0%, #6ee7b7 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .book-sub {
    font-size: 13px;
    color: #cbd5e1;
    line-height: 1.6;
    margin-top: 12px;
    font-family: -apple-system, sans-serif;
  }
  .gold-divider {
    width: 60px;
    height: 3px;
    background: #10b981;
    margin: 18px 0;
  }
  /* Tablet preview next to book */
  .tablet-preview {
    position: absolute;
    width: 480px;
    height: 360px;
    right: 80px;
    top: 90px;
    background: #09120e;
    border: 1px solid rgba(16, 185, 129, 0.35);
    border-radius: 20px;
    padding: 28px;
    transform: rotateY(12deg) rotateX(6deg) translateZ(-30px);
    box-shadow: 0 35px 70px rgba(0,0,0,0.85);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    opacity: 0.95;
  }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(10, 20, 15, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #ecfdf5;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
    font-family: -apple-system, sans-serif;
  }
</style>
</head>
<body>
  <div class="glow-emerald"></div>
  <div class="stage">
    <div class="book-container">
      <div class="book-cover">
        <div>
          <div class="book-pre">NEXNISH BUSINESS PRESS</div>
          <div class="gold-divider"></div>
          <h1 class="book-title">THE<br><span>FREELANCER</span><br>HANDBOOK</h1>
          <p class="book-sub">Scale from zero to $10,000/month with client acquisition, value pricing & high-ticket retaining systems.</p>
        </div>
        <div>
          <div style="font-size: 12px; font-weight: 700; color: #a7f3d0; font-family: -apple-system, sans-serif;">BY NISHAN & STUDIO TEAM</div>
          <div style="font-size: 10px; color: #6ee7b7; opacity: 0.8; margin-top: 3px; font-family: -apple-system, sans-serif;">150 Pages · Complete 2026 Edition</div>
        </div>
      </div>
    </div>
    <div class="tablet-preview">
      <div>
        <div style="font-size: 10px; color: #34d399; font-weight: 700; text-transform: uppercase; font-family: sans-serif;">CHAPTER 04 // VALUE-BASED PRICING</div>
        <div style="font-size: 22px; font-weight: 800; color: #fff; margin-top: 6px; font-family: sans-serif;">The $5k Minimum Retainer Formula</div>
      </div>
      <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 18px; font-family: sans-serif; font-size: 12px; color: #cbd5e1; line-height: 1.65;">
        "Never quote hours. Calculate client revenue delta: if a redesign boosts their checkout conversion by 2.2%, that's $80,000 extra annual margin. A $6,500 quote becomes a no-brainer investment."
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 11px; color: #6ee7b7; font-family: sans-serif; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 12px;">
        <span>✓ 12 Proposal Templates</span>
        <span>✓ High-Ticket Retainers</span>
        <span>✓ Notion Tracker</span>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#10b981;">📖</span> 150-Page Definitive Guide · PDF, ePub & Notion Workspace Edition
    </div>
  </div>
</body>
</html>`;

// 6. Midjourney Prompt Pack (Prompts) - Photorealistic cyberpunk art landscape
const midjourneyPackHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #2b1347 0%, #110720 55%, #06020c 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-violet {
    position: absolute;
    width: 780px;
    height: 600px;
    background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, rgba(99, 102, 241, 0.05) 50%, transparent 70%);
    top: -150px;
    left: 210px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
    perspective: 1200px;
  }
  .center-frame {
    width: 680px;
    height: 430px;
    background: linear-gradient(160deg, #1e1335 0%, #0e0719 100%);
    border: 1px solid rgba(139, 92, 246, 0.45);
    border-radius: 24px;
    box-shadow: 
      0 40px 90px -20px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(139, 92, 246, 0.22);
    padding: 24px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    z-index: 10;
  }
  .art-preview {
    width: 100%;
    height: 250px;
    border-radius: 14px;
    position: relative;
    overflow: hidden;
  }
  .prompt-display {
    background: rgba(0,0,0,0.6);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px;
    padding: 14px 18px;
    font-family: ui-monospace, SFMono-Regular, monospace;
    font-size: 11px;
    line-height: 1.6;
    color: #e2e8f0;
  }
  .prompt-tag {
    color: #a78bfa;
    font-weight: 700;
  }
  .card-left {
    position: absolute;
    width: 370px;
    height: 290px;
    left: 70px;
    background: #150d24;
    border: 1px solid rgba(139, 92, 246, 0.28);
    border-radius: 18px;
    transform: rotateY(22deg) translateZ(-40px);
    opacity: 0.88;
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .card-right {
    position: absolute;
    width: 370px;
    height: 290px;
    right: 70px;
    background: #150d24;
    border: 1px solid rgba(139, 92, 246, 0.28);
    border-radius: 18px;
    transform: rotateY(-22deg) translateZ(-40px);
    opacity: 0.88;
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(22, 13, 38, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(139, 92, 246, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #ede9fe;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="glow-violet"></div>
  <div class="stage">
    <div class="card-left">
      <div style="font-size: 10px; color: #a78bfa; font-weight: 700; text-transform: uppercase;">PRESET // BIOLUMINESCENT DOME</div>
      <!-- SVG Landscape preview -->
      <svg width="100%" height="150" viewBox="0 0 330 150" style="border-radius: 10px;">
        <defs>
          <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#064e3b" />
            <stop offset="100%" stop-color="#022c22" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g1)" />
        <circle cx="165" cy="75" r="45" fill="none" stroke="#10b981" stroke-width="2" />
        <circle cx="165" cy="75" r="25" fill="#34d399" opacity="0.8" filter="blur(8px)" />
      </svg>
      <div style="font-size: 11px; color: #cbd5e1; font-family: monospace;">--v 6.1 --ar 16:9 --style raw</div>
    </div>
    <div class="card-right">
      <div style="font-size: 10px; color: #ec4899; font-weight: 700; text-transform: uppercase;">PRESET // HYPER-SURREAL COSMOS</div>
      <svg width="100%" height="150" viewBox="0 0 330 150" style="border-radius: 10px;">
        <defs>
          <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#831843" />
            <stop offset="100%" stop-color="#4c0519" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g2)" />
        <polygon points="165,30 215,120 115,120" fill="none" stroke="#f43f5e" stroke-width="2" />
        <circle cx="165" cy="80" r="15" fill="#fb7185" filter="blur(6px)" />
      </svg>
      <div style="font-size: 11px; color: #cbd5e1; font-family: monospace;">--v 6.1 --s 750 --c 20</div>
    </div>
    <div class="center-frame">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 11px; font-weight: 800; color: #c4b5fd; text-transform: uppercase; letter-spacing: 1px;">CINEMATIC LIGHTBOX // SEED #49281</span>
        <span style="font-size: 10px; background: rgba(139, 92, 246, 0.2); color: #ddd6fe; padding: 4px 10px; border-radius: 100px; font-weight: 700;">Midjourney v6.1</span>
      </div>
      <div class="art-preview">
        <!-- High-res cinematic SVG landscape inside artwork -->
        <svg width="100%" height="100%" viewBox="0 0 632 250">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0a0518" />
              <stop offset="40%" stop-color="#1f0e38" />
              <stop offset="70%" stop-color="#581c87" />
              <stop offset="100%" stop-color="#db2777" />
            </linearGradient>
            <linearGradient id="desertGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#180c2e" />
              <stop offset="100%" stop-color="#07030e" />
            </linearGradient>
            <filter id="neonGlow">
              <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <rect width="632" height="250" fill="url(#skyGrad)" />
          <!-- Stars -->
          <circle cx="50" cy="30" r="1.5" fill="#fff" opacity="0.8" />
          <circle cx="120" cy="45" r="1" fill="#fff" opacity="0.6" />
          <circle cx="210" cy="25" r="2" fill="#fff" opacity="0.9" />
          <circle cx="340" cy="40" r="1" fill="#fff" opacity="0.7" />
          <circle cx="480" cy="20" r="1.5" fill="#fff" opacity="0.8" />
          <circle cx="570" cy="50" r="2" fill="#fff" opacity="0.9" />
          <!-- Mountains / Dunes -->
          <path d="M 0 170 Q 150 140 316 165 T 632 150 L 632 250 L 0 250 Z" fill="url(#desertGrad)" />
          <!-- Glowing Alien Monolith -->
          <polygon points="300,50 332,50 340,195 292,195" fill="#090514" stroke="#a855f7" stroke-width="2" />
          <!-- Cyber core inside monolith -->
          <line x1="316" y1="65" x2="316" y2="180" stroke="#00f2fe" stroke-width="3" filter="url(#neonGlow)" />
          <circle cx="316" cy="110" r="12" fill="#38bdf8" filter="url(#neonGlow)" />
        </svg>
      </div>
      <div class="prompt-display">
        <span class="prompt-tag">/imagine prompt:</span> 70mm cinematic shot of iridescent cyber-monolith in an obsidian desert at twilight, anamorphic lens flare, Kodak 5207 color science <span class="prompt-tag">--v 6.1 --ar 16:9 --style raw --s 750</span>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#a78bfa;">✦</span> 200 Cinematic Midjourney Prompts · High-Res Seed Presets Included
    </div>
  </div>
</body>
</html>`;

// 7. Notion Business OS (Templates)
const notionOsHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #152238 0%, #0a111e 55%, #05080f 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-blue {
    position: absolute;
    width: 750px;
    height: 600px;
    background: radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(37, 99, 235, 0.05) 50%, transparent 70%);
    top: -150px;
    left: 225px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .notion-board {
    width: 890px;
    height: 480px;
    background: #0d121f;
    border: 1px solid rgba(56, 189, 248, 0.38);
    border-radius: 22px;
    box-shadow: 
      0 40px 90px -20px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(56, 189, 248, 0.18);
    display: flex;
    overflow: hidden;
    z-index: 10;
  }
  .notion-sidebar {
    width: 220px;
    background: #080d16;
    border-right: 1px solid rgba(255, 255, 255, 0.08);
    padding: 24px 18px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .notion-content {
    flex: 1;
    padding: 28px 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .kpi-row {
    display: flex;
    gap: 14px;
    margin-top: 14px;
  }
  .kpi-box {
    flex: 1;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 14px;
  }
  .kanban-grid {
    display: flex;
    gap: 14px;
    margin-top: 16px;
    height: 200px;
  }
  .kanban-col {
    flex: 1;
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .kanban-card {
    background: #141b2d;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 11px;
    color: #e2e8f0;
  }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(10, 16, 28, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(56, 189, 248, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #f0f9ff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="glow-blue"></div>
  <div class="stage">
    <div class="notion-board">
      <div class="notion-sidebar">
        <div>
          <div style="font-size: 13px; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 8px;">
            <span>⚡</span> NexNish OS 3.0
          </div>
          <div style="margin-top: 24px; display: flex; flex-direction: column; gap: 10px; font-size: 12px; color: #94a3b8;">
            <div style="color: #38bdf8; font-weight: 700;">📊 Main Dashboard</div>
            <div>🎯 Sprint Objectives</div>
            <div>💼 Client Pipeline CRM</div>
            <div>💰 Revenue & P&L</div>
            <div>📅 Content Calendar</div>
          </div>
        </div>
        <div style="font-size: 10px; color: #64748b;">Notion Pro Certified Template</div>
      </div>
      <div class="notion-content">
        <div>
          <div style="font-size: 11px; color: #38bdf8; font-weight: 700; text-transform: uppercase;">WORKSPACE COMMAND CENTER</div>
          <h2 style="font-size: 24px; font-weight: 800; color: #fff; margin-top: 4px;">Executive Overview</h2>
        </div>
        <div class="kpi-row">
          <div class="kpi-box">
            <div style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600;">Monthly Revenue</div>
            <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">৳ 485,000</div>
            <div style="font-size: 10px; color: #10b981; margin-top: 2px;">▲ +28% this month</div>
          </div>
          <div class="kpi-box">
            <div style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600;">Active Projects</div>
            <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">12 On Track</div>
            <div style="font-size: 10px; color: #38bdf8; margin-top: 2px;">94% completion rate</div>
          </div>
          <div class="kpi-box">
            <div style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600;">Open CRM Deals</div>
            <div style="font-size: 20px; font-weight: 800; color: #fff; margin-top: 4px;">৳ 1,250,000</div>
            <div style="font-size: 10px; color: #f59e0b; margin-top: 2px;">8 in negotiation</div>
          </div>
        </div>
        <div class="kanban-grid">
          <div class="kanban-col">
            <div style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">To Do (4)</div>
            <div class="kanban-card">Client Brand Brief - Apex</div>
            <div class="kanban-card">Setup Stripe Webhook</div>
          </div>
          <div class="kanban-col">
            <div style="font-size: 10px; font-weight: 700; color: #38bdf8; text-transform: uppercase;">In Progress (3)</div>
            <div class="kanban-card" style="border-left: 3px solid #38bdf8;">Landing Page Redesign</div>
            <div class="kanban-card" style="border-left: 3px solid #f59e0b;">Investor Deck Polish</div>
          </div>
          <div class="kanban-col">
            <div style="font-size: 10px; font-weight: 700; color: #10b981; text-transform: uppercase;">Done (18)</div>
            <div class="kanban-card" style="border-left: 3px solid #10b981;">Q3 Retrospective</div>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#38bdf8;">✦</span> All-in-One Notion Business OS · 1-Click Duplicate & Instant Access
    </div>
  </div>
</body>
</html>`;

// 8. AI Chatbot Starter (Scripts)
const chatbotStarterHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 20%, #301323 0%, #130910 55%, #070306 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .glow-rose {
    position: absolute;
    width: 780px;
    height: 600px;
    background: radial-gradient(circle, rgba(244, 63, 94, 0.2) 0%, rgba(225, 29, 72, 0.05) 50%, transparent 70%);
    top: -150px;
    left: 210px;
    filter: blur(80px);
  }
  .stage {
    position: relative;
    width: 1100px;
    height: 580px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .chat-window {
    width: 840px;
    height: 480px;
    background: #110c13;
    border: 1px solid rgba(244, 63, 94, 0.38);
    border-radius: 24px;
    box-shadow: 
      0 40px 90px -20px rgba(0, 0, 0, 0.95),
      0 0 50px rgba(244, 63, 94, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 10;
  }
  .chat-header {
    height: 56px;
    background: #0d080f;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
  }
  .chat-body {
    flex: 1;
    padding: 24px 28px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    justify-content: flex-end;
  }
  .msg-user {
    align-self: flex-end;
    max-width: 540px;
    background: #e11d48;
    color: #fff;
    padding: 12px 18px;
    border-radius: 16px 16px 4px 16px;
    font-size: 13px;
    line-height: 1.5;
  }
  .msg-ai {
    align-self: flex-start;
    max-width: 600px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #f1f5f9;
    padding: 14px 20px;
    border-radius: 16px 16px 16px 4px;
    font-size: 13px;
    line-height: 1.6;
  }
  .chat-input-bar {
    height: 64px;
    background: #0d080f;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 12px 24px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .bottom-badge {
    position: absolute;
    bottom: 22px;
    background: rgba(24, 12, 19, 0.85);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(244, 63, 94, 0.35);
    padding: 10px 24px;
    border-radius: 100px;
    color: #ffe4e6;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    z-index: 20;
  }
</style>
</head>
<body>
  <div class="glow-rose"></div>
  <div class="stage">
    <div class="chat-window">
      <div class="chat-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 10px; height: 10px; border-radius: 50%; background: #10b981;"></div>
          <span style="font-size: 13px; font-weight: 700; color: #fff;">NexNish AI Agent · Streaming v2</span>
        </div>
        <div style="display: flex; gap: 8px; font-size: 11px;">
          <span style="background: rgba(244, 63, 94, 0.15); color: #fda4af; padding: 4px 10px; border-radius: 100px;">RAG Enabled (Pinecone)</span>
          <span style="background: rgba(16, 185, 129, 0.15); color: #6ee7b7; padding: 4px 10px; border-radius: 100px;">Stripe Integrated</span>
        </div>
      </div>
      <div class="chat-body">
        <div class="msg-user">
          Can you analyze our last 3 months retention from the customer dataset and recommend 2 immediate product optimizations?
        </div>
        <div class="msg-ai">
          <div style="font-size: 10px; color: #fda4af; font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">RAG CONTEXT: 1,420 CUSTOMER ROWS MATCHED</div>
          Analyzed 1,420 subscription cycles. Churn drops 62% once users configure team invites on Day 1.
          <br><br>
          <strong style="color: #fff;">1. Team Invite Onboarding Gate:</strong> Introduce 1-click Slack / Google Workspace team invite in signup flow.<br>
          <strong style="color: #fff;">2. Automated Milestone Nudges:</strong> Trigger WhatsApp & in-app alerts when key value moments are hit.
        </div>
      </div>
      <div class="chat-input-bar">
        <div style="flex: 1; height: 38px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 100px; padding: 0 16px; display: flex; align-items: center; font-size: 12px; color: #64748b;">
          Ask your AI assistant anything or upload files...
        </div>
        <div style="background: #e11d48; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 900;">
          ↑
        </div>
      </div>
    </div>
    <div class="bottom-badge">
      <span style="color:#fb7185;">⚡</span> Drop-in Next.js 15 Chatbot Starter · Streaming AI, RAG & Stripe Subscriptions
    </div>
  </div>
</body>
</html>`;

const products = [
  { slug: 'startup-pitch-deck-kit', html: pitchDeckHtml },
  { slug: '100-ai-prompt-library', html: promptLibraryHtml },
  { slug: 'brand-identity-pack', html: brandIdentityHtml },
  { slug: 'react-boilerplate-pro', html: reactBoilerplateHtml },
  { slug: 'freelancer-handbook', html: freelancerHandbookHtml },
  { slug: 'midjourney-prompt-pack', html: midjourneyPackHtml },
  { slug: 'notion-business-os', html: notionOsHtml },
  { slug: 'ai-chatbot-starter', html: chatbotStarterHtml },
];

console.log(`Starting high-resolution render of ${products.length} product photos...`);
for (const p of products) {
  const outPath = path.join(OUTPUT_DIR, `${p.slug}.jpg`);
  renderHtmlToImage(p.html, outPath);
}
console.log('All product photos successfully rendered!');
