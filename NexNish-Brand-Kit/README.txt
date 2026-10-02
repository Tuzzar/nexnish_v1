NexNish Brand Kit — v1.0
========================

কোন ফাইল কোথায় ব্যবহার করবেন
------------------------------
01-logo-svg/      সব লোগোর vector ফাইল। যত বড় করেন ঝাপসা হবে না। ওয়েবসাইট, প্রিন্ট আর ডিজাইনারের জন্য এগুলোই সবচেয়ে ভালো।
02-logo-png/      একই লোগো transparent PNG-তে (২০০০px; আইকন ১০২৪px)। Canva, Facebook, ডকুমেন্টে ব্যবহারের জন্য।
03-favicon/  ওয়েবসাইটের ব্রাউজার ট্যাব আইকন আর মোবাইল হোম-স্ক্রিন আইকন।
04-social/   প্রোফাইল ছবি, Facebook/LinkedIn/YouTube কভার, আর লিংক শেয়ার করলে যে ছবি দেখায় (OG image)।
NexNish-Brand-Guidelines.pdf  রং, ফন্ট আর ব্যবহারের নিয়ম।

ফাইলের নামের মানে
------------------
-color       সাদা বা হালকা ব্যাকগ্রাউন্ডের জন্য (মূল ভার্সন)
-white-text  কালো বা ডার্ক ব্যাকগ্রাউন্ডের জন্য
-black       এক রঙের কালো (প্রিন্ট, স্ট্যাম্প)
-white       এক রঙের সাদা (ছবির উপর বা কমলা ব্যাকগ্রাউন্ডে)
horizontal   আইকন বামে, নাম ডানে। ওয়েবসাইট হেডার আর ইমেইলের জন্য।
stacked      আইকন উপরে, নাম নিচে। স্কয়ার জায়গা আর পোস্টারের জন্য।
tagline      BUILD • SELL • GROW সহ

ওয়েবসাইটে লাগানো (nexnish.com)
--------------------------------
1) 03-favicon ফোল্ডারের সব ফাইল সাইটের root-এ (public/) রাখুন।
2) <head>-এ এটা বসান:

<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#F26A1F">
<meta property="og:image" content="https://nexnish.com/og-image-1200x630.png">
<meta name="twitter:card" content="summary_large_image">

3) 04-social/og-image-1200x630.png ফাইলটাও root-এ রাখুন।
4) হেডারের লোগো:
   <img src="/nexnish-horizontal-color.svg" alt="NexNish" height="40">
   (ডার্ক হেডার হলে nexnish-horizontal-white-text.svg)

ব্র্যান্ড রং
-------------
NexNish Orange  #F26A1F
Orange Light    #F99A3C   (আইকনের গ্রেডিয়েন্টের শুরু)
Orange Deep     #E8501E   (আইকনের গ্রেডিয়েন্টের শেষ)
Ink             #141414
Slate Gray      #6E6E73
Night (dark bg) #0F0F10

ফন্ট: Poppins (Bold 700 / Medium 500 / Regular 400) — Google Fonts-এ ফ্রি।
SVG ফাইলের লেখা outline করা, তাই ফন্ট ইন্সটল না থাকলেও লোগো ঠিকঠাক দেখাবে।
