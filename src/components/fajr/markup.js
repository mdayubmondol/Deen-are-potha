// "ফজরের বীর" campaign page body (static HTML, wired up by tracker.js).
// Lives under src/ so Tailwind sees its classes. The site Navbar/Footer wrap it.
const FAJR_HTML = `
<!-- ===== Hero ===== -->
<section class="hero-bg relative overflow-hidden">
  <div class="star-pattern absolute inset-0" aria-hidden="true"></div>
  <div class="relative max-w-6xl mx-auto px-4 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
    <div class="text-white">
      <span class="inline-block text-amber-300 font-bold text-sm tracking-wide border border-amber-300/60 rounded-full px-3 py-1">রিজালুল ফজর • বাংলাদেশ</span>
      <h1 class="mt-4 text-5xl md:text-7xl font-bold leading-tight text-white">ফজরের বীর</h1>
      <p class="mt-2 text-xl md:text-2xl text-amber-300 font-bold">৪০ দিনের ফজর চ্যালেঞ্জ</p>
      <p class="mt-4 text-emerald-100 text-[1rem] max-w-xl">আলজেরিয়ার ছয়জন শিশু থেকে শুরু হওয়া উদ্যোগ আজ ২০টিরও বেশি দেশে। এবার বাংলাদেশের প্রতিটি মহল্লার মসজিদে, ইনশাআল্লাহ।</p>
      <div class="mt-7 flex flex-wrap gap-3">
        <a href="#tracker" class="px-6 py-3 rounded-full bg-amber-400 text-amber-950 font-bold hover:bg-amber-300 focus-ring">আজ থেকে শুরু করো</a>
        <a href="#mosque" class="px-6 py-3 rounded-full border border-emerald-200/70 text-white font-bold hover:bg-white/10 focus-ring">মসজিদ নিবন্ধন</a>
      </div>
      <dl class="mt-9 grid grid-cols-3 gap-3 max-w-md">
        <div class="bg-white/10 rounded-2xl p-3"><dt class="text-emerald-200 text-xs">টানা</dt><dd class="text-2xl font-bold">৪০ দিন</dd></div>
        <div class="bg-white/10 rounded-2xl p-3"><dt class="text-emerald-200 text-xs">ছড়িয়েছে</dt><dd class="text-2xl font-bold">২০+ দেশ</dd></div>
        <div class="bg-white/10 rounded-2xl p-3"><dt class="text-emerald-200 text-xs">শুরু হয়েছিল</dt><dd class="text-2xl font-bold">৬ জনে</dd></div>
      </dl>
    </div>
    <div class="relative">
      <div class="absolute -inset-3 rounded-[2rem] bg-amber-300/20 blur-2xl" aria-hidden="true"></div>
      <img src="/fajr/fajr-cover.jpg" alt="মসজিদে কিশোরদের দল, সামনে টুপি পরা এক কিশোর" class="relative w-full max-w-md mx-auto aspect-[3/4] object-cover rounded-[2rem] border-4 border-amber-300/70 shadow-2xl" onerror="this.style.display='none'">
    </div>
  </div>
</section>
<nav aria-label="ক্যাম্পেইনের অংশ" class="bg-white border-b border-slate-200">
  <div class="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto no-scrollbar text-[0.9rem] font-bold text-slate-700">
    <a href="#campaign" class="shrink-0 px-3 py-3 hover:text-emerald-800">ক্যাম্পেইন</a>
    <a href="#tracker" class="shrink-0 px-3 py-3 hover:text-emerald-800">ট্র্যাকার</a>
    <a href="#namaz" class="shrink-0 px-3 py-3 hover:text-emerald-800">নামাজের নিয়ম</a>
    <a href="#certificate" class="shrink-0 px-3 py-3 hover:text-emerald-800">সনদ ও উপহার</a>
    <a href="#mosque" class="shrink-0 px-3 py-3 hover:text-emerald-800">মসজিদ নিবন্ধন</a>
    <a href="#donate" class="shrink-0 px-3 py-3 hover:text-emerald-800">সহযোগিতা</a>
  </div>
</nav>


<!-- ===== Campaign story ===== -->
<section id="campaign" class="max-w-6xl mx-auto px-4 py-16">
  <div class="grid md:grid-cols-5 gap-10">
    <div class="md:col-span-3">
      <p class="text-emerald-700 font-bold text-sm">যেভাবে শুরু</p>
      <h2 class="text-3xl md:text-4xl font-bold text-emerald-950 mt-1">ছয়জন শিশু থেকে বিশ্বজুড়ে আন্দোলন</h2>
      <p class="mt-4 text-slate-700">আলজেরিয়ার সেতিফ প্রদেশের আইন এল কেবিরায় কুরআন শিক্ষক <b>ওমর ইসাউয়ি</b> প্রায় চার বছর আগে মাত্র ছয়জন ছাত্রকে নিয়ে ফজরের জামাতে যাওয়া শুরু করেন। ২০২৬ সালের নভেম্বরে ভোরের অন্ধকারে শিশুদের দল বেঁধে মসজিদে যাওয়ার ভিডিও ছড়িয়ে পড়ে, আর উদ্যোগটি পরিচিতি পায় <b>“রিজালুল ফজর”</b> নামে।</p>
      <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white border border-slate-200 rounded-2xl p-3"><p class="text-xs text-slate-500">আলজেরিয়া</p><p class="font-bold text-emerald-800">রিজালুল ফজর</p></div>
        <div class="bg-white border border-slate-200 rounded-2xl p-3"><p class="text-xs text-slate-500">জর্ডান</p><p class="font-bold text-emerald-800">নাশামা আল-ফজর</p></div>
        <div class="bg-white border border-slate-200 rounded-2xl p-3"><p class="text-xs text-slate-500">মরক্কো</p><p class="font-bold text-emerald-800">ফুরসান আল-ফজর</p></div>
        <div class="bg-white border border-slate-200 rounded-2xl p-3"><p class="text-xs text-slate-500">মিশর</p><p class="font-bold text-emerald-800">রিজালাত আল-ফজর</p></div>
      </div>
      <p class="mt-4 text-slate-600 text-[0.95rem]">কুয়েত, কাতার, ওমান, তুরস্ক, ভারত, ইথিওপিয়াসহ ২০টিরও বেশি দেশ ও অঞ্চলে ছড়িয়েছে; যুক্তরাষ্ট্র ও কানাডার মসজিদেও চলছে। আন্তর্জাতিক মুসলিম স্কলার্স ইউনিয়ন ও ওমানের গ্র্যান্ড মুফতি শায়খ আহমদ আল-খলিলি উদ্যোগটির প্রশংসা করেছেন।</p>
    </div>
    <div class="md:col-span-2 flex flex-col gap-3">
      <p class="text-emerald-700 font-bold text-sm">আগেই সফল হয়েছে</p>
      <div class="bg-emerald-50 rounded-2xl p-4"><p class="text-2xl font-bold text-emerald-800">৬১,০০০</p><p class="text-slate-700 text-[0.9rem]">শিশু নিবন্ধিত হয়েছিল তুরস্কের কোনিয়ায়; ৪০ দিন পূর্ণ করলে উপহার সাইকেল।</p></div>
      <div class="bg-emerald-50 rounded-2xl p-4"><p class="text-2xl font-bold text-emerald-800">১,২৮৪</p><p class="text-slate-700 text-[0.9rem]">কিশোর অংশ নেয় যুক্তরাজ্যের “ফজর নাইটস”-এ; ফজরের পর হালাকা, খেলা আর নাস্তা।</p></div>
      <div class="bg-emerald-50 rounded-2xl p-4"><p class="text-2xl font-bold text-emerald-800">৫ → ১০০+</p><p class="text-slate-700 text-[0.9rem]">ওমানের মাসকাটে ৫ জন দিয়ে শুরু, পরে ১০০-র বেশি শিশুকে সম্মাননা।</p></div>
    </div>
  </div>

  <!-- How to join -->
  <div class="mt-14">
    <p class="text-emerald-700 font-bold text-sm">অংশগ্রহণ</p>
    <h2 class="text-3xl font-bold text-emerald-950 mt-1">কীভাবে অংশ নেবে?</h2>
    <ol class="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <li class="bg-white border border-slate-200 rounded-3xl p-5"><span class="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold inline-flex items-center justify-center">১</span><p class="font-bold mt-3 text-emerald-900">তাড়াতাড়ি ঘুম</p><p class="text-slate-600 text-[0.9rem]">এশার পর দ্রুত ঘুমাও, অ্যালার্ম দিয়ে রাখো।</p></li>
      <li class="bg-white border border-slate-200 rounded-3xl p-5"><span class="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold inline-flex items-center justify-center">২</span><p class="font-bold mt-3 text-emerald-900">অভিভাবকের সাথে</p><p class="text-slate-600 text-[0.9rem]">বাবা বা দায়িত্বশীল বড়দের সাথে মসজিদে যাও।</p></li>
      <li class="bg-white border border-slate-200 rounded-3xl p-5"><span class="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold inline-flex items-center justify-center">৩</span><p class="font-bold mt-3 text-emerald-900">জামাতে শামিল</p><p class="text-slate-600 text-[0.9rem]">ফজরের জামাতে দাঁড়াও, পারলে প্রথম তাকবিরে।</p></li>
      <li class="bg-white border border-slate-200 rounded-3xl p-5"><span class="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold inline-flex items-center justify-center">৪</span><p class="font-bold mt-3 text-emerald-900">ট্র্যাকারে টিক</p><p class="text-slate-600 text-[0.9rem]">নিচের অনলাইন ট্র্যাকারে বা ছাপানো কার্ডে দিনটি চিহ্নিত করো।</p></li>
    </ol>
    <div class="mt-5 grid md:grid-cols-2 gap-4">
      <div class="bg-emerald-50 border border-emerald-200 rounded-3xl p-5">
        <p class="font-bold text-emerald-900">মসজিদ, অভিভাবক ও শিক্ষকদের করণীয়</p>
        <ul class="mt-2 list-disc pl-5 text-slate-700 text-[0.92rem] space-y-1">
          <li>ফুল দিয়ে হাসিমুখে স্বাগত, নামাজের পর ৫ মিনিটের ছোট হাদিস</li>
          <li>হালকা নাস্তা, মাঝে মাঝে খেলাধুলা বা “বাবা বনাম কিশোর” প্রতিযোগিতা</li>
          <li>অভিভাবক নিজেও সাথে যান; স্কুল-মাদ্রাসার শিক্ষকরা উৎসাহ দিন</li>
        </ul>
      </div>
      <div class="bg-amber-50 border border-amber-300 rounded-3xl p-5">
        <p class="font-bold text-amber-900 flex items-center gap-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>শিশু নিরাপত্তা নীতি</p>
        <ul class="mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-800 text-[0.9rem]">
          <li>• ভোরে শিশু একা নয়, অভিভাবকের সাথে</li>
          <li>• অভিভাবকের সম্মতিতে নিবন্ধন</li>
          <li>• মসজিদে দায়িত্বশীল প্রাপ্তবয়স্ক থাকবেন</li>
          <li>• পর্যাপ্ত ঘুম; পড়াশোনার ক্ষতি নয়</li>
          <li>• অনুমতি ছাড়া শিশুর ছবি অনলাইনে নয়</li>
          <li>• কোনো জোর নয়, শুধু ভালোবাসা ও উৎসাহ</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<!-- ===== Tracker ===== -->
<section id="tracker" class="bg-emerald-950 star-pattern">
  <div class="max-w-6xl mx-auto px-4 py-16">
    <div class="text-center text-white">
      <p class="text-amber-300 font-bold text-sm">অনলাইন ট্র্যাকার</p>
      <h2 class="text-3xl md:text-4xl font-bold mt-1 text-white">আমার ৪০ দিনের ফজর</h2>
      <p class="text-emerald-200 mt-2 text-[0.95rem]">কোনো অ্যাকাউন্ট বা ভেরিফিকেশন লাগবে না। প্রতিটি টিক নিজে থেকেই সংরক্ষিত হয়; ফোন বদলালেও নাম ও অভিভাবকের নম্বর দিলে আগের হিসাব ফিরে আসবে।</p>
    </div>

    <!-- Setup -->
    <div id="setupCard" class="hidden mt-8 max-w-xl mx-auto bg-white rounded-3xl p-6 shadow-xl">
      <h3 class="text-xl font-bold text-emerald-900">শুরু করতে তোমার তথ্য দাও</h3>
      <p class="text-slate-500 text-[0.85rem] mt-1">শুধু নাম আর মসজিদ লাগবে। অভিভাবকের ফোন বা ইমেইল দিলে ফোন বদলালেও একই নাম ও নম্বর দিয়ে আগের ট্র্যাকার নিজে থেকেই ফিরে আসবে। ইমেইল দিলে নিশ্চিতকরণ আর সনদের লিংক ইমেইলেও পাবে।</p>
      <form id="setupForm" class="mt-4 grid gap-3">
        <label class="grid gap-1 text-[0.9rem] font-bold text-slate-700">নাম *<input name="name" required maxlength="60" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal" placeholder="যেমন: আব্দুল্লাহ"></label>
        <div class="grid grid-cols-2 gap-3">
          <label class="grid gap-1 text-[0.9rem] font-bold text-slate-700">বয়স / শ্রেণি<input name="age" maxlength="20" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal" placeholder="যেমন: ১২ / ৬ষ্ঠ"></label>
          <label class="grid gap-1 text-[0.9rem] font-bold text-slate-700">শুরুর তারিখ *<input name="start" type="date" required class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
        </div>
        <label class="grid gap-1 text-[0.9rem] font-bold text-slate-700">মসজিদের নাম ও এলাকা *<input name="mosque" required maxlength="100" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal" placeholder="যেমন: বায়তুল আমান জামে মসজিদ, মিরপুর"></label>
        <label class="grid gap-1 text-[0.9rem] font-bold text-slate-700">অভিভাবকের ফোন বা ইমেইল (আগের ট্র্যাকার ফেরাতে কাজে লাগবে)<input name="contact" maxlength="80" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal" placeholder="০১XXXXXXXXX বা email@example.com"></label>
        <label class="flex items-start gap-2 text-[0.85rem] text-slate-600"><input type="checkbox" name="consent" required class="mt-1.5 accent-emerald-700">অভিভাবক জানেন এবং সম্মতি দিয়েছেন। ভোরে শিশু অভিভাবকের সাথে মসজিদে যাবে। সনদ যাচাইয়ের জন্য এই তথ্য দ্বীন এর পথে-র কাছে সংরক্ষিত থাকবে।</label>
        <div class="flex gap-2 mt-1">
          <button class="flex-1 rounded-full bg-emerald-800 text-white font-bold py-3 hover:bg-emerald-700 focus-ring">চ্যালেঞ্জ শুরু করো</button>
          <button type="button" id="cancelSetup" class="hidden rounded-full border border-slate-300 px-5 font-bold text-slate-700 focus-ring">বাতিল</button>
        </div>
      </form>
    </div>

    <!-- Dashboard -->
    <div id="dashCard" class="hidden mt-8 grid lg:grid-cols-3 gap-5">
      <div class="lg:col-span-1 flex flex-col gap-5">
        <div class="bg-white rounded-3xl p-5">
          <div class="flex items-center justify-between gap-2">
            <label for="profileSelect" class="text-[0.8rem] font-bold text-slate-500">কার ট্র্যাকার</label>
            <button id="addProfile" class="text-[0.8rem] font-bold text-emerald-700 hover:underline">+ নতুন সদস্য</button>
          </div>
          <select id="profileSelect" class="focus-ring mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-bold text-emerald-900"></select>
          <p id="pMosque" class="text-slate-600 text-[0.85rem] mt-2"></p>
          <div id="certStatus" class="hidden mt-3 rounded-2xl p-3 text-[0.85rem] font-bold"></div>
          <div class="mt-4 flex items-center gap-4">
            <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-labelledby="ringLabel">
              <circle cx="60" cy="60" r="50" fill="none" class="ring-track" stroke-width="12"/>
              <circle id="ringFill" cx="60" cy="60" r="50" fill="none" class="ring-fill" stroke-width="12" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="314.16" transform="rotate(-90 60 60)"/>
              <text id="ringText" x="60" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="#064e3b">০</text>
              <text x="60" y="80" text-anchor="middle" font-size="12" fill="#64748b">/ ৪০ দিন</text>
            </svg>
            <div class="flex flex-col gap-1">
              <p id="ringLabel" class="sr-only">৪০ দিনের অগ্রগতি</p>
              <p class="text-[0.85rem] text-slate-500">টানা চলছে</p>
              <p id="streak" class="text-2xl font-bold text-emerald-800">০ দিন</p>
              <p class="text-[0.85rem] text-slate-500">প্রথম তাকবির</p>
              <p id="takbirCount" class="font-bold text-amber-700">০ বার</p>
            </div>
          </div>
          <div id="badges" class="mt-4 grid grid-cols-4 gap-2"></div>
          <div class="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <p id="syncStatus" class="text-[0.8rem] font-bold text-slate-400"></p>
            <div class="flex gap-1">
              <button id="editProfile" class="rounded-full px-3 py-1 text-[0.8rem] font-bold text-slate-600 hover:bg-slate-100 focus-ring">তথ্য বদলাও</button>
              <button id="deleteProfile" class="rounded-full px-3 py-1 text-[0.8rem] font-bold text-red-700 hover:bg-red-50 focus-ring">মুছে ফেলো</button>
            </div>
          </div>
        </div>

        <div class="bg-emerald-50 rounded-3xl p-5 border border-emerald-200">
          <p class="text-[0.8rem] font-bold text-emerald-700">আজকের হাদিস</p>
          <p id="hadithText" class="mt-1 font-bold text-emerald-950 leading-relaxed"></p>
          <p id="hadithRef" class="text-[0.8rem] text-slate-500 mt-1"></p>
        </div>
      </div>

      <div class="lg:col-span-2 bg-white rounded-3xl p-5 md:p-6">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 class="text-xl font-bold text-emerald-900">৪০ দিনের ঘর</h3>
            <p id="rangeText" class="text-slate-500 text-[0.85rem]"></p>
          </div>
          <button id="markToday" class="rounded-full bg-emerald-800 text-white font-bold px-5 py-2.5 hover:bg-emerald-700 focus-ring">আজ ফজর পড়েছি ✓</button>
        </div>
        <p class="text-slate-500 text-[0.8rem] mt-2">ঘরে চাপ দিলে টিক পড়বে; আবার চাপ দিলে প্রথম তাকবির (★) যোগ হবে; তৃতীয়বার চাপে মুছে যাবে। আগামী দিনের ঘর বন্ধ থাকবে।</p>
        <div id="grid" class="mt-4 grid grid-cols-5 sm:grid-cols-8 gap-2"></div>
        <div id="completeBox" class="hidden mt-5 rounded-3xl bg-gradient-to-br from-amber-300 to-amber-400 p-5 text-amber-950">
          <p class="text-xl font-bold">মাশাআল্লাহ! তুমি ফজরের বীর!</p>
          <p class="mt-1 text-[0.95rem]">৪০ দিন পূর্ণ হয়েছে। এখন সনদ ও উপহারের জন্য জমা দাও।</p>
          <a href="#certificate" class="inline-block mt-3 rounded-full bg-emerald-900 text-white font-bold px-5 py-2.5 focus-ring">সনদের জন্য জমা দাও →</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== Namaz rules ===== -->
<section id="namaz" class="max-w-6xl mx-auto px-4 py-16">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <p class="text-emerald-700 font-bold text-sm">শিখে নাও</p>
      <h2 class="text-3xl md:text-4xl font-bold text-emerald-950 mt-1">ফজরের নামাজের নিয়ম</h2>
      <p class="text-slate-600 mt-2">সময়: সুবহে সাদিক থেকে সূর্যোদয়ের আগ পর্যন্ত। আগে ২ রাকাত সুন্নত, তারপর জামাতে ২ রাকাত ফরজ।</p>
    </div>
    <div class="flex gap-2"><span class="rounded-full bg-emerald-700 text-white font-bold px-4 py-1.5 text-sm">২ রাকাত সুন্নত</span><span class="rounded-full bg-emerald-950 text-white font-bold px-4 py-1.5 text-sm">২ রাকাত ফরজ</span></div>
  </div>
  <div class="mt-6 bg-emerald-50 border border-emerald-200 rounded-3xl p-5">
    <p class="font-bold text-emerald-900">আগে অজু করে নাও</p>
    <ol class="mt-2 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-1 text-slate-700 text-[0.92rem]">
      <li>১. নিয়ত করে “বিসমিল্লাহ” বলো</li><li>২. দুই হাত কবজি পর্যন্ত ৩ বার</li><li>৩. কুলি ও নাকে পানি, ৩ বার করে</li><li>৪. পুরো মুখমণ্ডল ৩ বার</li>
      <li>৫. দুই হাত কনুইসহ ৩ বার</li><li>৬. মাথা মাসেহ</li><li>৭. দুই পা টাখনুসহ ৩ বার</li>
    </ol>
  </div>
  <div id="steps" class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4"></div>
  <p class="mt-4 text-slate-500 text-[0.85rem]">মাযহাবভেদে ছোটখাটো পার্থক্য আছে। সূরা, দোয়া ও নিয়ম বিস্তারিত শিখতে মসজিদের ইমাম সাহেবকে জিজ্ঞেস করো, আর <a class="text-emerald-700 font-bold underline" href="/">দ্বীন এর পথে</a> ওয়েবসাইটে দোয়া ও নামাজের সময় দেখে নাও।</p>
</section>

<!-- ===== Certificate & rewards ===== -->
<section id="certificate" class="bg-white border-y border-slate-200">
  <div class="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10 items-start">
    <div>
      <p class="text-emerald-700 font-bold text-sm">সনদ ও উপহার</p>
      <h2 class="text-3xl md:text-4xl font-bold text-emerald-950 mt-1">৪০ দিন পূর্ণ হলে পুরস্কার</h2>
      <ol class="mt-6 space-y-3">
        <li class="flex gap-3"><span class="w-8 h-8 shrink-0 rounded-full bg-amber-400 text-amber-950 font-bold inline-flex items-center justify-center">১</span><p class="text-slate-700"><b>ইমাম সাহেবের সই:</b> ছাপানো ট্র্যাকারে ইমাম সাহেব সই ও সিল দেবেন।</p></li>
        <li class="flex gap-3"><span class="w-8 h-8 shrink-0 rounded-full bg-amber-400 text-amber-950 font-bold inline-flex items-center justify-center">২</span><p class="text-slate-700"><b>জমা দাও:</b> নিচের ফর্ম পূরণ করে জমা দাও। চাইলে WhatsApp-এ সই করা ট্র্যাকারের ছবিও পাঠাও। শিশুর নিজের ছবি লাগবে না।</p></li>
        <li class="flex gap-3"><span class="w-8 h-8 shrink-0 rounded-full bg-amber-400 text-amber-950 font-bold inline-flex items-center justify-center">৩</span><p class="text-slate-700"><b>যাচাই:</b> দ্বীন এর পথে টিম মসজিদের সাথে যোগাযোগ করে যাচাই করবে।</p></li>
        <li class="flex gap-3"><span class="w-8 h-8 shrink-0 rounded-full bg-amber-400 text-amber-950 font-bold inline-flex items-center justify-center">৪</span><p class="text-slate-700"><b>পুরস্কার:</b> যাচাইকৃত অনলাইন সনদ, শেয়ার করার মতো সোশ্যাল মিডিয়া ব্যানার (অভিভাবকের অনুমতিতে) আর দ্বীন এর পথে-র উপহার।</p></li>
      </ol>

      <form id="certForm" class="mt-8 bg-emerald-50 border border-emerald-200 rounded-3xl p-5 grid gap-3">
        <p class="font-bold text-emerald-900">সনদের জন্য জমা দাও</p>
        <div class="grid sm:grid-cols-2 gap-3">
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">নাম *<input name="name" required maxlength="60" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">বয়স / শ্রেণি<input name="age" maxlength="20" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700 sm:col-span-2">মসজিদের নাম ও এলাকা *<input name="mosque" required maxlength="100" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">ইমাম সাহেবের নাম *<input name="imam" required maxlength="60" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">ইমাম/কমিটির ফোন<input name="imamPhone" maxlength="20" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">শুরুর তারিখ *<input name="start" type="date" required class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
          <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">অভিভাবকের ফোন বা ইমেইল *<input name="contact" required maxlength="80" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal bg-white"></label>
        </div>
        <button id="certSubmit" class="rounded-full bg-emerald-800 text-white font-bold py-3 hover:bg-emerald-700 focus-ring">সনদের জন্য জমা দাও</button>
        <p class="text-[0.8rem] text-slate-500">জমা দিলে দ্বীন এর পথে টিম যাচাই করে সনদ দেবে। সনদ তৈরি হলে এই পেজের ট্র্যাকারেই সনদের লিংক দেখা যাবে।</p>
      </form>
    </div>

    <div class="flex flex-col gap-5">
      <p class="text-slate-500 text-sm font-bold">নমুনা — যাচাইয়ের পর এভাবে পাঠানো হবে</p>
      <div class="relative rounded-3xl bg-[#fbf8f0] border-[6px] border-double border-amber-500 p-6 md:p-8 text-center shadow-lg">
        <span class="absolute top-3 right-3 text-[0.7rem] font-bold text-amber-800 bg-amber-100 rounded-full px-2 py-0.5">নমুনা</span>
        <img src="https://resource.mdayubmondol.com/wp-content/uploads/2026/10/Deen-er-Pothe_logo.png" alt="" class="h-10 mx-auto">
        <p class="mt-3 text-amber-700 font-bold tracking-wide text-sm">সম্মাননা সনদ</p>
        <p class="text-3xl md:text-4xl font-bold text-emerald-900 mt-1">ফজরের বীর</p>
        <p class="mt-3 text-slate-600 text-[0.9rem]">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে</p>
        <p class="text-2xl font-bold text-emerald-950 mt-1 border-b-2 border-dotted border-amber-500 inline-block px-6">[শিক্ষার্থীর নাম]</p>
        <p class="mt-3 text-slate-700 text-[0.9rem]">[মসজিদের নাম]-এ টানা ৪০ দিন ফজরের নামাজ জামাতে আদায় করে “ফজরের বীর” চ্যালেঞ্জ সফলভাবে সম্পন্ন করেছে।</p>
        <div class="mt-6 grid grid-cols-3 gap-3 text-[0.75rem] text-slate-500">
          <div><div class="border-t border-slate-400 pt-1">ইমাম সাহেব</div></div>
          <div><div class="border-t border-slate-400 pt-1">সনদ নং: DEP-FAJR-XXXX</div></div>
          <div><div class="border-t border-slate-400 pt-1">দ্বীন এর পথে</div></div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4 items-start">
        <div class="aspect-square rounded-3xl hero-bg relative overflow-hidden p-4 flex flex-col justify-between text-white">
          <div class="star-pattern absolute inset-0" aria-hidden="true"></div>
          <span class="relative text-[0.65rem] text-amber-300 font-bold">সোশ্যাল মিডিয়া ব্যানার • নমুনা</span>
          <div class="relative">
            <p class="text-[0.8rem] text-emerald-100">আলহামদুলিল্লাহ, আমি</p>
            <p class="text-2xl font-bold leading-tight">ফজরের বীর</p>
            <p class="text-[0.75rem] text-amber-300 font-bold">৪০/৪০ দিন সম্পন্ন</p>
          </div>
          <span class="relative text-[0.65rem] text-emerald-200">deenerpothe.org/fajr</span>
        </div>
        <div class="rounded-3xl bg-amber-50 border border-amber-300 p-4">
          <p class="font-bold text-amber-900">উপহার</p>
          <p class="text-slate-700 text-[0.88rem] mt-1">ডোনারদের সহায়তায় ৪০ দিন পূর্ণকারীদের জন্য উপহার। উপহারের ধরন সময়মতো ঘোষণা করা হবে।</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ===== Mosque registration ===== -->
<section id="mosque" class="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10 items-center">
  <div>
    <p class="text-emerald-700 font-bold text-sm">ইমাম ও কমিটির জন্য</p>
    <h2 class="text-3xl md:text-4xl font-bold text-emerald-950 mt-1">আপনার মসজিদ যুক্ত করুন</h2>
    <p class="text-slate-700 mt-3">নিবন্ধিত মসজিদ পাবে প্রিন্ট করার মতো ব্রোশিওর, ট্র্যাকার কার্ড, প্রতিদিনের হাদিস তালিকা আর সনদ যাচাইয়ে অগ্রাধিকার।</p>
    <a href="/" class="inline-flex mt-5 items-center gap-2 rounded-full border border-emerald-700 text-emerald-800 font-bold px-5 py-2.5 hover:bg-emerald-50 focus-ring">ব্রোশিওর ডাউনলোড (মূল সাইট)</a>
  </div>
  <form id="mosqueForm" class="bg-white border border-slate-200 rounded-3xl p-5 grid gap-3 shadow-sm">
    <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">মসজিদের নাম *<input name="mosque" required maxlength="100" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
    <div class="grid sm:grid-cols-2 gap-3">
      <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">এলাকা ও জেলা *<input name="area" required maxlength="80" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
      <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">দায়িত্বশীলের নাম *<input name="person" required maxlength="60" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
      <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">ফোন *<input name="phone" required maxlength="20" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
      <label class="grid gap-1 text-[0.85rem] font-bold text-slate-700">আনুমানিক কিশোর সংখ্যা<input name="count" maxlength="10" class="focus-ring rounded-xl border border-slate-300 px-3 py-2 font-normal"></label>
    </div>
    <label class="flex items-center gap-2 text-[0.85rem] text-slate-700"><input type="checkbox" name="print" class="accent-emerald-700">আমাদের মুদ্রিত কপি দরকার</label>
    <button class="rounded-full bg-emerald-800 text-white font-bold py-3 hover:bg-emerald-700 focus-ring">WhatsApp-এ নিবন্ধন পাঠান</button>
  </form>
</section>

<!-- ===== Donate ===== -->
<section id="donate" class="hero-bg relative overflow-hidden">
  <div class="star-pattern absolute inset-0" aria-hidden="true"></div>
  <div class="relative max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10">
    <div class="text-white">
      <p class="text-amber-300 font-bold text-sm">সহযোগিতা</p>
      <h2 class="text-3xl md:text-4xl font-bold mt-1 text-white">এই আলো ছড়াতে পাশে থাকুন</h2>
      <p class="text-emerald-100 mt-3">দ্বীন এর পথে একটি অলাভজনক বাংলা ইসলামিক শিক্ষা উদ্যোগ। ব্রোশিওর, সনদ ও ব্যানার সবার জন্য ফ্রি; খরচ চলে আপনাদের দানে।</p>
      <ul class="mt-5 grid sm:grid-cols-2 gap-2 text-[0.92rem]">
        <li class="bg-white/10 rounded-2xl px-4 py-3">ব্রোশিওর ও ট্র্যাকার ছাপা ও বিতরণ</li>
        <li class="bg-white/10 rounded-2xl px-4 py-3">৪০ দিন পূর্ণকারীদের উপহার</li>
        <li class="bg-white/10 rounded-2xl px-4 py-3">অনলাইন সনদ, ব্যানার ও যাচাই ব্যবস্থা</li>
        <li class="bg-white/10 rounded-2xl px-4 py-3">ফজরের পর নাস্তায় মসজিদকে সহায়তা</li>
        <li class="bg-white/10 rounded-2xl px-4 py-3 sm:col-span-2">ওয়েবসাইট ও অ্যাপ পরিচালনা</li>
      </ul>
      <p class="mt-6 text-amber-300 font-bold">“সদকা কখনো সম্পদ কমায় না।” <span class="text-emerald-200 font-normal text-sm">— সহিহ মুসলিম ২৫৮৮</span></p>
    </div>
    <div class="bg-white rounded-3xl p-6 shadow-xl">
      <p class="text-xl font-bold text-emerald-900">অনলাইনে নিরাপদে দান করুন</p>
      <p class="text-slate-600 text-[0.92rem] mt-2">দ্বীন এর পথে-র মূল ওয়েবসাইটের সহযোগিতা পেজে নিরাপদ পেমেন্টের মাধ্যমে দান করা যায়। সংগৃহীত অনুদানের হিসাবও সেখানে দেখা যায়।</p>
      <a href="/donate" class="mt-5 flex items-center justify-center gap-2 rounded-full bg-amber-400 text-amber-950 font-bold text-lg py-3.5 hover:bg-amber-300 focus-ring">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>
        এখনই দান করুন
      </a>
      <p class="text-[0.8rem] text-slate-500 mt-2 text-center">দ্বীন এর পথে-এর অনুদান পেজে যাবে</p>
      <div class="mt-5 bg-amber-50 border border-amber-300 rounded-2xl p-4">
        <p class="font-bold text-amber-900">স্পনসর হোন</p>
        <p class="text-slate-700 text-[0.9rem]">একটি মসজিদের ৪০ দিনের নাস্তা বা উপহারের দায়িত্ব নিন।</p>
        <a id="sponsorLink" href="#" class="inline-flex mt-3 rounded-full bg-emerald-800 text-white font-bold px-5 py-2.5 hover:bg-emerald-700 focus-ring">WhatsApp: ০১৫১৮৯৯১৩২৭</a>
      </div>
    </div>
  </div>
</section>

<!-- ===== FAQ ===== -->
<section class="max-w-3xl mx-auto px-4 py-16">
  <h2 class="text-3xl font-bold text-emerald-950 text-center">সাধারণ প্রশ্ন</h2>
  <div class="mt-6 grid gap-3">
    <details class="bg-white border border-slate-200 rounded-2xl p-4"><summary class="font-bold cursor-pointer text-emerald-900">অ্যাকাউন্ট খুলতে হবে?</summary><p class="mt-2 text-slate-700 text-[0.92rem]">না। নাম ও মসজিদ দিলেই ট্র্যাকার চালু হয়। কোনো ভেরিফিকেশন বা পাসওয়ার্ড নেই।</p></details>
    <details class="bg-white border border-slate-200 rounded-2xl p-4"><summary class="font-bold cursor-pointer text-emerald-900">তথ্য কোথায় থাকে?</summary><p class="mt-2 text-slate-700 text-[0.92rem]">তোমার ফোনের এই ব্রাউজারে, আর সনদ যাচাইয়ের জন্য দ্বীন এর পথে-র সার্ভারে। নাম, মসজিদ, বয়স, অভিভাবকের যোগাযোগ আর কোন দিন পড়েছ, শুধু এগুলো জমা হয়; শুধু দ্বীন এর পথে টিম দেখতে পারে। “মুছে ফেলো” চাপলে সার্ভার থেকেও মুছে যায়। অন্য ফোনে শুরু করার সময় একই নাম ও অভিভাবকের ফোন বা ইমেইল দিলে আগের ট্র্যাকার নিজে থেকেই ফিরে আসে।</p></details>
    <details class="bg-white border border-slate-200 rounded-2xl p-4"><summary class="font-bold cursor-pointer text-emerald-900">এক ফোনে কয়েকজন ভাই-বোনের হিসাব রাখা যাবে?</summary><p class="mt-2 text-slate-700 text-[0.92rem]">হ্যাঁ। “+ নতুন সদস্য” দিয়ে যত খুশি প্রোফাইল যোগ করা যায়।</p></details>
    <details class="bg-white border border-slate-200 rounded-2xl p-4"><summary class="font-bold cursor-pointer text-emerald-900">একদিন বাদ পড়লে কী হবে?</summary><p class="mt-2 text-slate-700 text-[0.92rem]">হতাশ হয়ো না। মসজিদ নিজেই নিয়ম ঠিক করবে: আবার শুরু, নাকি দুয়েক দিনের ছাড়। ট্র্যাকারে মোট দিন আর টানা দিন দুটোই দেখা যায়।</p></details>
    <details class="bg-white border border-slate-200 rounded-2xl p-4"><summary class="font-bold cursor-pointer text-emerald-900">মেয়েরা কি অংশ নিতে পারবে?</summary><p class="mt-2 text-slate-700 text-[0.92rem]">অবশ্যই, ঘরে সময়মতো ফজর আদায় করে ট্র্যাকার রাখতে পারবে। মসজিদভিত্তিক আয়োজন স্থানীয় মসজিদের ব্যবস্থা অনুযায়ী হবে।</p></details>
  </div>
</section>


<dialog id="toast" class="rounded-2xl p-0 max-w-sm w-[90%]">
  <div class="p-5"><p id="toastText" class="text-slate-800"></p><div class="mt-4 flex justify-end gap-2"><button id="toastNo" class="hidden rounded-full border border-slate-300 px-4 py-1.5 font-bold">না</button><button id="toastOk" class="rounded-full bg-emerald-800 text-white px-5 py-1.5 font-bold">ঠিক আছে</button></div></div>
</dialog>
`;

export default FAJR_HTML;
