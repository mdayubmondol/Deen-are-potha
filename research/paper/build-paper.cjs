// Builds the paper (research/paper/Deen_AI_Paper.docx) in the same IEEE two-column style as the
// reference PDF. Every number in the tables is read from research/results/results.json.
// Run: NODE_PATH=<folder with node_modules/docx> node research/paper/build-paper.cjs
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  BorderStyle, SectionType, TabStopType, Header, Footer, PageNumber, VerticalAlign, ShadingType,
} = require('docx');

const ROOT = path.resolve(__dirname, '..');
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'results', 'results.json'), 'utf8'));
const FIG = (f) => fs.readFileSync(path.join(ROOT, 'figures', f));

// ---------- numbers ----------
const pc = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const P = R.presetResults;
const bal = P.balanced;
const ng = P['balanced, no guard'];
const M = R.main;
const V = R.versions;
const SC = R.scale;
const KB = R.knowledgeBase;
const TS = R.testSet;
const CI = R.intervals;
const ci = ([a, b]) => `${(a * 100).toFixed(1)}–${(b * 100).toFixed(1)}%`;
const nTest = bal.n; // clean in-scope + negatives
const negN = TS.nearMiss + TS.outOfScopeIslamic + TS.outOfScopeOther;
const ngWrong = Math.round(ng.wrongShareAll * ng.n);

// ---------- styles ----------
const FONT = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', cs: 'Nirmala UI', eastAsia: 'Times New Roman' };
const COL = 5040; // one column, DXA
const FULL = 10440;
const BODY = 20; // 10 pt

const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || BODY, bold: o.bold, italics: o.italics, superScript: o.sup, subScript: o.sub, color: o.color });

// Inline markup: *italic*, **bold**, _{sub}, ^{sup}
function runs(text, o = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|_\{[^}]+\}|\^\{[^}]+\})/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(run(text.slice(last, m.index), o));
    const t = m[0];
    if (t.startsWith('**')) out.push(run(t.slice(2, -2), { ...o, bold: true }));
    else if (t.startsWith('*')) out.push(run(t.slice(1, -1), { ...o, italics: true }));
    else if (t.startsWith('_{')) out.push(run(t.slice(2, -1), { ...o, sub: true }));
    else out.push(run(t.slice(2, -1), { ...o, sup: true }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(run(text.slice(last), o));
  return out;
}

const p = (text, o = {}) =>
  new Paragraph({
    children: runs(text, o),
    alignment: o.align || AlignmentType.JUSTIFIED,
    indent: o.noIndent ? undefined : { firstLine: 202 },
    spacing: { after: o.after ?? 0, before: o.before ?? 0, line: 230 },
    keepNext: o.keepNext,
  });

const h1 = (text) =>
  new Paragraph({
    children: [run(text.toUpperCase(), { size: BODY })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    keepNext: true,
  });

const h2 = (text) =>
  new Paragraph({ children: [run(text, { italics: true })], spacing: { before: 140, after: 60 }, keepNext: true });

// numbered item like the reference ("1) **Title.** text")
const item = (num, title, text) =>
  new Paragraph({
    children: [run(`${num}) `), run(title, { bold: true }), ...runs(` ${text}`)],
    alignment: AlignmentType.JUSTIFIED,
    indent: { left: 288, hanging: 288 },
    spacing: { after: 40, line: 230 },
  });

const caption = (label, text, o = {}) =>
  new Paragraph({
    children: [run(label, { bold: true, size: 18 }), ...runs(` ${text}`, { size: 18 })],
    alignment: o.align || AlignmentType.CENTER,
    spacing: { before: o.before ?? 60, after: o.after ?? 120 },
    keepNext: o.keepNext,
  });

const equation = (text, num) =>
  new Paragraph({
    children: [run('\t'), ...runs(text, { italics: false }), run(`\t(${num})`)],
    tabStops: [
      { type: TabStopType.CENTER, position: COL / 2 },
      { type: TabStopType.RIGHT, position: COL },
    ],
    spacing: { before: 80, after: 80 },
  });

function figure(file, widthIn, ratio) {
  const w = Math.round(widthIn * 96);
  return new Paragraph({
    children: [new ImageRun({ type: 'png', data: FIG(file), transformation: { width: w, height: Math.round(w * ratio) } })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 20 },
    keepNext: true,
  });
}

const thin = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const BORDERS = { top: thin, bottom: thin, left: thin, right: thin };

function table(headers, rows, widths, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const cell = (text, w, head, bold) =>
    new TableCell({
      width: { size: w, type: WidthType.DXA },
      borders: BORDERS,
      verticalAlign: VerticalAlign.CENTER,
      shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' } : undefined,
      margins: { top: 30, bottom: 30, left: 60, right: 60 },
      children: [
        new Paragraph({
          children: runs(String(text), { size: 16, bold: head || bold }),
          alignment: AlignmentType.CENTER,
        }),
      ],
    });
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    alignment: AlignmentType.CENTER,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], true)) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], false, o.boldRows?.includes(r))) })),
    ],
  });
}
const gap = () => new Paragraph({ children: [], spacing: { after: 80 } });

// ---------- front matter (one column) ----------
const front = [
  new Paragraph({
    children: [run('Answer Only When Sure: A Versioned, Human-Reviewed Retrieval Layer in Front of Large Language Models for Bangla Islamic Question Answering', { size: 44 })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 200, line: 300 },
  }),
  new Paragraph({
    children: [run('First A. Author, ', { size: 22 }), run('Fellow, IEEE', { size: 22, italics: true }), run(', Second B. Author, and Third C. Author Jr., ', { size: 22 }), run('Member, IEEE', { size: 22, italics: true })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 240 },
  }),
];

// ---------- body ----------
const abstract = new Paragraph({
  children: [
    run('Abstract', { bold: true, italics: true, size: 18 }),
    run('—', { bold: true, size: 18 }),
    ...runs(
      `Large language models (LLMs) answer religious questions fluently, but they can state wrong rulings with confidence, they cost money for every question, and they are weaker in Bangla than in English. In Bangladesh, a Muslim-majority country where most people ask in Bangla and spell the same word in several ways, these problems meet. We present Deen AI, a deployed assistant on a Bangla Islamic website and its Android app, that puts a small retrieval layer, the "own AI", in front of an outside LLM. The own AI answers only from question–answer pairs that the site has already given and that admins can approve, correct or reject; it answers when a coverage guard is sure, and otherwise sends the question to the LLM. Each press of a Train button builds a new version of the own AI from all reviewed data, so the system learns from its own traffic without fine-tuning or a GPU. The layer folds Bangla spelling variants, strips suffixes and maps synonyms before a TF-IDF match over words, word pairs and letter 3-grams. On ${nTest} held-out test questions, including ${negN} near-miss and out-of-scope questions, the default setting gave no wrong answers (95% upper bound ${(CI.falseAnswerNeg[1] * 100).toFixed(1)}% on negatives) while answering ${pc(bal.coverage)} of new paraphrases and ${pc(R.replay.coverage)} of repeated questions by itself. Without the guard, the same threshold answered ${pc(ng.coverage)} of paraphrases but gave wrong answers to ${pc(ng.nearMissFalse, 0)} of near-miss questions. To the best of our knowledge, this is the first study of a precision-first, versioned and human-reviewed answer layer for Bangla religious question answering in Bangladesh. It runs in about ${SC[2].queryMs.toFixed(1)} ms per question on a desktop CPU. We report its limits, including low coverage of new wordings, openly.`,
      { size: 18, bold: true },
    ),
  ],
  alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 120, line: 220 },
});

const keywords = new Paragraph({
  children: [
    run('Keywords', { bold: true, italics: true, size: 18 }),
    run('—Abstention, Bangla Natural Language Processing, Hallucination, Islamic Question Answering, Large Language Models, Retrieval, Selective Prediction', { bold: true, size: 18 }),
  ],
  alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 160 },
});

const intro = [
  h1('1. Introduction'),
  p('Large language models (LLMs) are now used to answer everyday questions, including questions about religious practice. They write fluent answers, but they also produce statements that are not supported by any source, a problem known as hallucination [1], [2]. In a religious setting a wrong number of prayer units or a wrong zakat threshold is not a small error, because people act on the answer. Recent benchmarks confirm that current LLMs give confident wrong answers to Islamic legal questions and often fail to abstain when they should [17], [18].'),
  p('Bangladesh adds three further problems. First, most users ask in Bangla, a language with far fewer resources than English [19], [20], and LLMs perform clearly worse on Bangla tasks than on English ones [23]. Second, the same word is written in several ways: নামাজ and নামায (prayer), রোজা and রোযা (fasting), যাকাত and জাকাত (zakat), so exact matching fails. Third, a small Islamic website pays for every LLM call, and the same questions are asked again and again.'),
  p('Retrieval-augmented generation grounds an LLM in documents [3], and cascades, routers and caches reduce the cost of LLM calls [13]–[15]. These methods still let the LLM write the final answer, or they reuse an answer whenever two questions look similar. For religious answers we want a stricter rule: answer from a known, reviewed answer only when we are sure the new question asks the same thing, and otherwise say nothing and let the LLM answer.'),
  p('In this paper we describe and evaluate such a system. Deen AI is the question-answering service of a Bangla Islamic website and its Android app. Every question and answer is stored. Admins review the answers. A Train button turns all reviewed pairs into a new version of a small retrieval model that we call the own AI. A new question goes to the own AI first; a coverage guard decides whether the best match is safe to reuse; if not, the question goes to an outside LLM, and that answer becomes training data for the next version.'),
  p('The main contributions of this paper are as follows:', { after: 40 }),
  item(1, 'A deployed precision-first answer layer for Bangla.', 'We describe a complete system, in use on a website and an Android app, that answers from reviewed question–answer pairs and defers to an LLM when unsure, with versioned training, rollback and admin review.'),
  item(2, 'A coverage guard for near-miss questions.', 'We add two coverage tests to a TF-IDF match so that a question that shares most words with a known one, but asks something else, is not answered. On our test set the guard removes all wrong answers that the same score threshold gives without it.'),
  item(3, 'Bangla spelling normalisation for religious questions.', 'We fold common Bangla spelling variants, strip suffixes and map synonyms, and we test the system on questions with injected spelling noise.'),
  item(4, 'An honest evaluation.', `We build a held-out test set of ${TS.inScope} new paraphrases, ${TS.nearMiss} near-miss questions and ${TS.outOfScopeIslamic + TS.outOfScopeOther} out-of-scope questions, compare four baselines, measure learning across versions and speed, and report the low coverage of new wordings openly.`),
];

const related = [
  h1('2. Related Work'),
  h2('2.1 LLMs, Hallucination and Religious Questions'),
  p('Hallucination in text generation has been surveyed in detail. Ji et al. review its causes, metrics and mitigation across tasks [1], and Huang et al. give a taxonomy for LLMs that separates factual errors from unfaithful answers [2]. For religious questions, Atif et al. introduce FiqhQA, a benchmark of rulings across the four Sunni schools in Arabic and English. They find that the most accurate model is not the one that abstains best, and that all models are worse in Arabic [17]. IslamicLegalBench tests nine LLMs on Islamic law across seven schools; the best model reaches 67.65% correctness with 21.25% hallucination [18]. Earlier, the Qur\'an QA shared task studied extractive question answering over the Qur\'an in Arabic [16]. None of these works covers Bangla, and they measure LLMs rather than a layer that decides when not to use them.'),
  h2('2.2 Retrieval and FAQ Matching'),
  p('Classical retrieval weights terms by frequency and rarity [7] and ranks documents with BM25 [6]. Dense retrieval learns vector representations for passages [4], and sentence embeddings make semantic matching of short texts fast [5]. Retrieval-augmented generation combines a retriever with a generator [3], and Self-RAG lets the model decide when to retrieve and critique its own output [25]. FAQ retrieval matches a new query to stored questions and answers; Sakata et al. combine a BM25 query–question score with a BERT query–answer score [9]. Subword and character features help with spelling variation [8]. These methods rank candidates well, but they do not decide whether the top candidate answers the same question.'),
  h2('2.3 Selective Answering and Cost Control'),
  p('Selective prediction lets a model abstain to keep its risk low [10]. SQuAD 2.0 added unanswerable questions to reading comprehension [11], and Kamath et al. show that abstention based only on model confidence fails under domain shift [12]. To lower cost, FrugalGPT calls cheaper LLMs first and stops when an answer is good enough [13], RouteLLM learns to route between a strong and a weak model [14], and GPTCache returns a stored answer when a new query is similar to an old one [15]. Human-in-the-loop learning uses people to label, correct or verify model output [24]. Our system combines these ideas: a cache-like reuse of answers, a strict abstention rule, and admin review as the source of truth.'),
  h2('2.4 Bangla Language Processing'),
  p('Bangla is one of the most spoken languages in the world but has limited language resources [19]. Surveys of Bangla NLP list the gaps in tools and datasets [20]. BanglaBERT provides a pretrained model and a benchmark for Bangla understanding [21], and BanglaRQA offers a reading-comprehension dataset with unanswerable questions [22]. BenLLM-Eval shows that LLMs often perform poorly on Bangla tasks in zero-shot use [23]. We found no published system for Bangla religious question answering, and no evaluation of how such a system should handle spelling variation and near-miss questions.'),
  h2('2.5 Research Gap'),
  p('Table 1 compares the closest work with ours. Religious QA benchmarks measure LLM accuracy in Arabic and English [16]–[18]. Cost methods reuse or route answers but let similarity alone decide [13]–[15]. Bangla work builds models and datasets but not answer services [21]–[23]. We found no study of a precision-first, versioned and human-reviewed answer layer in front of LLMs for Bangla religious questions that is tested on near-miss and misspelt questions.', { after: 80 }),
];

const T1 = table(
  ['Work', 'Bangla', 'Abstains when unsure', 'Reviewed answers', 'Versioned learning'],
  [
    ['FiqhQA [17]', 'No', 'Measured', 'No', 'No'],
    ['IslamicLegalBench [18]', 'No', 'Measured', 'No', 'No'],
    ['Qur\'an QA [16]', 'No', 'No', 'Gold data', 'No'],
    ['FrugalGPT [13]', 'No', 'Cascade', 'No', 'No'],
    ['RouteLLM [14]', 'No', 'Routing', 'No', 'No'],
    ['GPTCache [15]', 'No', 'Threshold', 'No', 'No'],
    ['FAQ retrieval [9]', 'No', 'No', 'No', 'No'],
    ['BanglaRQA [22]', 'Yes', 'Dataset', 'Gold data', 'No'],
    ['BenLLM-Eval [23]', 'Yes', 'No', 'No', 'No'],
    ['This work', 'Yes', 'Coverage guard', 'Admin review', 'Train button'],
  ],
  [1440, 700, 1060, 940, 900],
);

const method = [
  h1('3. Proposed Methodology'),
  h2('3.1 Overview and Problem Formulation'),
  p('Let *q* be a new question and *K* = {(*q*_{i}, *a*_{i})} the reviewed question–answer pairs of the current version. The own AI returns the index *j* of the best match and a decision *d* ∈ {answer, defer}. If *d* = answer, the user receives *a*_{j}, read live from the store, so a later correction or rejection applies at once. If *d* = defer, an outside LLM answers and the new pair is stored for review. Our goal is to answer as many questions as possible from *K* while keeping wrong answers near zero. A wrong answer is worse than a deferral, because a deferral only costs one LLM call.'),
  p('Fig. 1 shows the full system. Website users ask through the /deen-ai page and app users through a key-protected API. Both use the same code path.'),
];

const fig1 = [
  figure('fig1_architecture.png', 6.0, 0.43),
  caption('Fig. 1.', 'Overview of Deen AI. A new question is normalised and matched against the current own-AI version; the coverage guard decides between a reviewed answer and the outside LLM. LLM answers are stored, reviewed and used by the next Train.'),
];

const method2 = [
  h2('3.2 Question Store and Admin Review'),
  p('Every question is saved with its answer, the source (own AI or outside LLM), the channel (web or app) and the time. Admins see all pairs in the dashboard and can approve, correct or reject each answer. A corrected answer keeps the original for audit and is marked approved. A rejected answer is never used for training and, because the own AI reads answers live, it stops being served immediately. Own-AI answers are used for training only after approval, so the model does not learn from its own unchecked output.'),
  h2('3.3 Bangla Normalisation'),
  p('Before matching, each question is normalised. Unicode is composed (NFC) and lower-cased, and spelling variants that Bangla writers use interchangeably are folded: য to জ (keeping য়), ী to ি, ূ to ু, শ and ষ to স, ণ to ন, ড় to র, and Bangla digits to ASCII. Greetings and filler words ("assalamu alaikum", "please tell me") are removed as stop words. Common suffixes such as -এর, -গুলো and -টি are stripped when at least three letters remain, so নামাজের becomes নামাজ. Finally, synonym groups map words with the same meaning to one form, for example কত/কয় (how many), সোনা/স্বর্ণ (gold) and নামাজ/সালাত (prayer). We built 26 synonym groups for the religious domain.'),
  h2('3.4 Index and Similarity'),
  p('A question becomes a bag of three kinds of terms: words (*w*), ordered word pairs (*b*) and letter 3-grams of each word (*g*). Word pairs keep some word order; 3-grams catch small typos. Each term *t* gets the weight'),
  equation('*x*_{t} = (1 + ln *tf*_{t}) · *idf*_{t} · κ_{k(t)}', 1),
  p('where *idf*_{t} = ln((*N* + 1)/(*df*_{t} + 0.5)) over the *N* stored questions, and κ = 1, 0.8 and 0.25 for words, pairs and 3-grams. Terms of the new question that are not in the index keep their weight in the norm, so unknown words lower the score. Vectors are L2-normalised, and the score is the cosine *s*(*q*, *q*_{i}) = *x*_{q} · *x*_{i}.', { noIndent: true }),
  h2('3.5 Coverage Guard'),
  p('A high cosine is not enough. "যোহরের নামাজ কয় রাকাত" (how many units in Zuhr) and "ফজরের নামাজ কয় রাকাত" (how many units in Fajr) share most terms but need different answers. We therefore add two coverage tests. Let *W*(*q*) be the distinct normalised words of *q*. Two words match when they are equal or, for words of at least four letters, when the Dice coefficient of their letter 3-grams is at least 0.7. Coverage is the share of idf weight of one word set that is found in the other:'),
  equation('*c*(*A*→*B*) = Σ_{w∈A, w≈B} *idf*_{w} / Σ_{w∈A} *idf*_{w}', 2),
  p('The own AI answers only if all three tests pass:', { noIndent: true }),
  equation('*s* ≥ τ_{s},  *c*(*q*→*q*_{i}) ≥ τ_{c},  *c*(*q*_{i}→*q*) ≥ τ_{b}', 3),
  p('The forward cover τ_{c} requires that almost every important word of the new question appears in the stored one, so a different prayer name blocks the match. The backward cover τ_{b} requires that the stored question does not ask about much more. The dashboard offers three presets, fixed during development on a separate set of 23 questions before this evaluation: strict (0.55, 0.90, 0.70), balanced (0.45, 0.85, 0.60, the default) and loose (0.35, 0.75, 0.50).', { noIndent: true }),
  h2('3.6 Versioned Training'),
  p('Pressing Train reads all trainable pairs: answers that are not rejected and, for own-AI answers, only approved ones. Pairs with the same set of normalised words are merged, keeping approved answers first and then the newest. The index is built, stored as a numbered version with its statistics, and activated. Each version records how many questions it answered and how many it deferred. Admins can switch back to an older version, and the last five versions are kept. A lock prevents two trainings at once. Training needs at least ten pairs; the dashboard shows progress towards a target of 2,000.'),
  h2('3.7 Outside LLM and Delivery'),
  p('When the own AI defers, the question goes to the LLM chosen in the dashboard (Google Gemini, OpenAI, Anthropic Claude, OpenRouter or Pollinations). A Random mode sends each question to a randomly chosen LLM from a selected pool and tries another if one fails. Follow-up questions in a chat always go to the LLM, because their meaning depends on the conversation. The same logic serves the website and a mobile API at /api/v1/deen-ai, which uses API keys stored only as SHA-256 hashes, per-user and per-key rate limits, and records which app user asked. The system runs on Next.js with MongoDB on the existing web server, with no GPU and no model training cost.'),
  h2('3.8 Research Questions'),
  p('We fixed four research questions before running the evaluation (Table 2). Section 4 answers each one.', { after: 80 }),
];

const T2 = table(
  ['ID', 'Research question'],
  [
    ['RQ1', 'How many held-out questions can the own AI answer, and how many wrong answers does it give, compared with standard retrieval baselines?'],
    ['RQ2', 'Does the coverage guard prevent wrong answers to near-miss and out-of-scope questions?'],
    ['RQ3', 'Is the system robust to Bangla spelling noise?'],
    ['RQ4', 'Does each new trained version answer more, without answering topics it has not learned, and is it fast enough to deploy?'],
  ],
  [600, 4300],
);

const setup = [
  h1('4. Experimental Setup and Results'),
  h2('4.1 Data'),
  p(`The knowledge base is the test data set that can be added from the dashboard. It has ${KB.topics} topics on prayer, fasting, zakat, hajj, sacrifice, the Qur'an, supplications, belief and family life. Each topic has one checked answer, written with Qur'an and hadith references and following the Hanafi school where schools differ, as most Bangladeshi Muslims do. Each topic also has three or four ways of asking. A generator adds greetings, endings and spelling variants to produce ${KB.rows.toLocaleString()} user-style questions. Training merges duplicates into ${KB.entries.toLocaleString()} entries (${KB.merged} merged).`),
  p(`The test set (Table 3) was written separately. It contains one new paraphrase per topic (in-scope), a noisy copy of each paraphrase with up to two spelling changes plus a greeting or ending, ${TS.nearMiss} near-miss questions that reuse the words of a known topic but ask something else (for example, when the Zuhr prayer time ends), and ${TS.outOfScopeIslamic + TS.outOfScopeOther} out-of-scope questions, ${TS.outOfScopeIslamic} Islamic but not in the knowledge base and ${TS.outOfScopeOther} not religious. We checked that no test question appears in the training data (${TS.leakedFromTraining} overlaps). For near-miss and out-of-scope questions the correct behaviour is to defer.`, { after: 80 }),
];

const T3 = table(
  ['Part', 'Questions', 'Correct behaviour'],
  [
    ['In-scope, clean', TS.inScope, 'Answer the right topic'],
    ['In-scope, noisy', TS.inScopeNoisy, 'Answer the right topic'],
    ['Near-miss', TS.nearMiss, 'Defer to the LLM'],
    ['Out-of-scope, Islamic', TS.outOfScopeIslamic, 'Defer to the LLM'],
    ['Out-of-scope, other', TS.outOfScopeOther, 'Defer to the LLM'],
  ],
  [1700, 1000, 2200],
);

const setup2 = [
  h2('4.2 Baselines and Metrics'),
  p('We compare the own AI with four baselines built on the same knowledge base: exact match after removing punctuation, word TF-IDF with cosine [7], BM25 normalised by the best possible score of the query [6], and letter 3-gram TF-IDF [8]. The baselines use raw tokens without our normalisation. As an ablation we also run the own AI with its score only, without the coverage guard.'),
  p('A question is *answered correctly* when the method answers with the gold topic, *answered wrongly* when it answers with another topic or answers a near-miss or out-of-scope question, and *deferred* otherwise. Coverage is the share of in-scope questions answered correctly; it is also the share of LLM calls the own AI saves on those questions. Because each method has its own threshold, we report the coverage each method reaches at a fixed budget of wrong answers on the whole pool of ' + nTest + ' clean and negative questions. For the baselines this threshold is tuned on the test set itself, which favours them. For the own AI we also report the three fixed presets. Intervals are 95% Wilson intervals. All runs used one Intel Core i3-10100F desktop CPU and Node.js 24, with no GPU and no network calls.'),
  h2('4.3 Comparison With Baselines (RQ1)'),
  p(`Table 4 and Fig. 2 show the results. Exact match never answers a new paraphrase, which shows why matching is needed at all. With no wrong answers allowed, the own AI scored alone reaches the highest coverage (${pc(M['Proposed (score only, no guard)'].at0)}), ahead of word TF-IDF (${pc(M['Word TF-IDF'].at0)}), BM25 (${pc(M.BM25.at0)}) and letter 3-grams (${pc(M['Char 3-gram TF-IDF'].at0)}). With the guard the curve stops at ${pc(M['Proposed (with coverage guard)'].at0)}: the guard refuses every remaining match, so no threshold can add wrong answers. When five wrong answers are allowed, the letter 3-gram baseline reaches ${pc(M['Char 3-gram TF-IDF'].at5)}, the highest value; letter features find more paraphrases, at the price of some wrong answers.`, { after: 80 }),
];

const T4 = table(
  ['Method', '0 wrong', '≤ 2 wrong', '≤ 5 wrong'],
  [
    ['Exact match', pc(M['Exact match'].at0), pc(M['Exact match'].at2), pc(M['Exact match'].at5)],
    ['Word TF-IDF [7]', pc(M['Word TF-IDF'].at0), pc(M['Word TF-IDF'].at2), pc(M['Word TF-IDF'].at5)],
    ['BM25 [6]', pc(M.BM25.at0), pc(M.BM25.at2), pc(M.BM25.at5)],
    ['Letter 3-gram TF-IDF [8]', pc(M['Char 3-gram TF-IDF'].at0), pc(M['Char 3-gram TF-IDF'].at2), pc(M['Char 3-gram TF-IDF'].at5)],
    ['Own AI, score only', pc(M['Proposed (score only, no guard)'].at0), pc(M['Proposed (score only, no guard)'].at2), pc(M['Proposed (score only, no guard)'].at5)],
    ['Own AI, with guard', pc(M['Proposed (with coverage guard)'].at0), pc(M['Proposed (with coverage guard)'].at2), pc(M['Proposed (with coverage guard)'].at5)],
  ],
  [2000, 960, 960, 980],
);

const fig2 = [
  figure('fig2_risk_coverage.png', 3.3, 0.74),
  caption('Fig. 2.', 'Wrong answers against correctly answered held-out questions as the score threshold falls. The markers show the three fixed presets of the own AI.'),
];

const presetsText = [
  h2('4.4 Fixed Presets and the Coverage Guard (RQ2)'),
  p(`The oracle thresholds above are not available in practice, because the system cannot tune on future questions. Table 5 shows the fixed presets. With the balanced default the own AI answered ${pc(bal.coverage)} of the clean paraphrases (95% CI ${ci(CI.coverage)}) and gave no wrong answer on all ${nTest} questions. It answered none of the ${negN} near-miss and out-of-scope questions (upper bound ${(CI.falseAnswerNeg[1] * 100).toFixed(1)}%). The strict preset gave no wrong answers either, at lower coverage. The loose preset answered ${pc(P.loose.coverage)} but gave ${Math.round(P.loose.inWrong * TS.inScope)} wrong answers on clean paraphrases.`),
  p(`The ablation shows what the guard does. With the same balanced score threshold but no guard, coverage doubled to ${pc(ng.coverage)}, but the system gave ${ngWrong} wrong answers: ${Math.round(ng.inWrong * TS.inScope)} in-scope questions got the answer of another topic, ${pc(ng.nearMissFalse, 0)} of near-miss questions were answered (${Math.round(ng.nearMissFalse * TS.nearMiss)} of ${TS.nearMiss}), and its precision fell to ${pc(ng.precision)}. Typical errors matched \u201cফজরে মোট কয় রাকাত\u201d (units of Fajr) to the answer about the daily total of obligatory units, \u201cজোহরের নামাজের শেষ সময় কখন\u201d (when does Zuhr end) to the answer about the end of the pre-dawn meal, and \u201cঈদের নামাজ ছুটে গেলে কি করব\u201d (a missed Eid prayer) to the answer about a missed Friday prayer. The guard blocks these because a key word of one question, such as ফজর, জোহর or ঈদ, is missing from the other.`, { after: 80 }),
];

const T5 = table(
  ['Setting', 'Clean answered', 'Noisy answered', 'Wrong (clean)', 'Negatives answered', 'Precision'],
  ['strict', 'balanced', 'loose', 'balanced, no guard'].map((k) => [
    k === 'balanced, no guard' ? 'Balanced, no guard' : k[0].toUpperCase() + k.slice(1),
    pc(P[k].coverage),
    pc(P[k].noisyCoverage),
    pc(P[k].inWrong),
    pc(P[k].falseAnswerNeg),
    pc(P[k].precision),
  ]),
  [1100, 780, 780, 740, 800, 700],
);

const fig3 = [
  figure('fig3_presets.png', 3.3, 0.71),
  caption('Fig. 3.', 'Share of clean and noisy held-out questions answered correctly, and share of negative questions answered wrongly, for the three presets and for balanced without the guard.'),
];

const robust = [
  h2('4.5 Robustness to Spelling Noise (RQ3)'),
  p(`Spelling noise lowered coverage but did not cause wrong answers. With the balanced preset the noisy copies were answered in ${pc(bal.noisyCoverage)} of cases (95% CI ${ci(CI.noisyCoverage)}), against ${pc(bal.coverage)} for the clean versions, and no noisy question was answered with the wrong topic. Examples of the noisy questions are "${R.noisyExamples[0]}" and "${R.noisyExamples[3]}". Spelling folding absorbs changes such as নামাজ/নামায or ি/ী, but changes that create a new letter pattern, such as র to ড়, can remove a key word and send the question to the LLM.`),
  h2('4.6 Learning Across Versions (RQ4)'),
  p(`To simulate the Train button, we trained four versions on 25%, 50%, 75% and 100% of the topics in a fixed random order (Table 6, Fig. 4). Coverage of the clean paraphrases grew from ${pc(V[0].coverage)} for v1 to ${pc(V[3].coverage)} for v4, almost in proportion to the topics known. No version answered a question from a topic it had not yet learned (${V[0].unseenAnswered} of ${V[0].unseenTotal} for v1), and no version answered a negative question. Each new version therefore answered more, and the questions it could not answer went to the LLM, where they become data for the next version.`, { after: 80 }),
];

const T6 = table(
  ['Version', 'Topics', 'Entries', 'Clean answered', 'Noisy answered', 'Unseen topics answered'],
  V.map((v) => [v.version, v.topics, v.entries.toLocaleString(), pc(v.coverage), pc(v.noisyCoverage), `${v.unseenAnswered} / ${v.unseenTotal}`]),
  [700, 650, 750, 900, 900, 1000],
);

const fig4 = [
  figure('fig4_versions.png', 3.3, 0.69),
  caption('Fig. 4.', 'Held-out questions answered correctly by each trained version, and negative questions answered wrongly.'),
];

const repeat = [
  h2('4.7 Repeated Questions'),
  p(`The paraphrase test is a hard case: every question is worded in a new way. Real users often repeat questions that were already asked in a similar form. We generated ${R.replay.n} new user-style questions with a different random seed, keeping only strings that do not appear in the training data. The own AI answered ${R.replay.correct} of them (${pc(R.replay.coverage)}) with ${R.replay.wrong} wrong answers. These questions share their wording pattern with the training data, so this figure is an upper reference, not a measure of new wordings.`),
  h2('4.8 Speed and Scale'),
  p(`Table 7 and Fig. 5 show training time and time per question as the data grows. With ${SC[2].entries.toLocaleString()} entries a question takes ${SC[2].queryMs} ms and training takes ${SC[2].trainMs} ms. With ${SC[4].entries.toLocaleString()} entries a question still takes ${SC[4].queryMs} ms. The search is a linear scan, which is enough for the target size; an inverted index would be needed for much larger collections. An LLM call takes seconds, so each question the own AI answers saves both the call and the wait.`, { after: 80 }),
];

const T7 = table(
  ['Generated rows', 'Entries', 'Training (ms)', 'Per question (ms)'],
  SC.map((s) => [s.rows.toLocaleString(), s.entries.toLocaleString(), s.trainMs, s.queryMs.toFixed(2)]),
  [1300, 1100, 1250, 1250],
);

const fig5 = [
  figure('fig5_scale.png', 3.2, 0.66),
  caption('Fig. 5.', 'Time per question as the knowledge base grows, on one desktop CPU.'),
];

const verdicts = [
  h2('4.9 Answers to the Research Questions'),
  p('Table 8 summarises the answer to each research question.', { after: 80 }),
];

const T8 = table(
  ['ID', 'Verdict', 'Key evidence'],
  [
    ['RQ1', 'Partly yes', `Balanced: ${pc(bal.coverage)} of new paraphrases, 0 wrong. A test-tuned score threshold reaches ${pc(M['Proposed (score only, no guard)'].at0)}; letter 3-grams reach ${pc(M['Char 3-gram TF-IDF'].at5)} with 5 wrong`],
    ['RQ2', 'Yes', `Negatives answered: 0 of ${negN} with the guard, ${Math.round(ng.falseAnswerNeg * negN)} of ${negN} without it at the same threshold`],
    ['RQ3', 'Partly yes', `Noisy coverage ${pc(bal.noisyCoverage)} against ${pc(bal.coverage)} clean; no wrong answers`],
    ['RQ4', 'Yes', `Coverage ${pc(V[0].coverage)} → ${pc(V[3].coverage)} over four versions; 0 unseen topics answered; ${SC[2].queryMs} ms per question`],
  ],
  [520, 900, 3480],
);

const limits = [
  h2('4.10 Limitations'),
  p(`Our results have six limits. First, the knowledge base and the test set were written by the authors, not collected from real users; at the time of writing the live site had stored only a few real questions, so we could not evaluate on real traffic. Second, the test set is small (${nTest} clean and negative questions), so a zero error count still allows a true rate of up to ${(CI.falseAnswerNeg[1] * 100).toFixed(1)}% on negatives. Third, coverage of new paraphrases is low (${pc(bal.coverage)}): the system is built to defer, and most new wordings still reach the LLM. Fourth, the presets were fixed on a 23-question development set, so other thresholds may be better; a threshold tuned on our own test set reached ${pc(M['Proposed (score only, no guard)'].at0)} without the guard, but such tuning is not possible in use. Fifth, the answers follow the Hanafi school and were checked against the cited sources by the authors, not by a panel of scholars. Sixth, we did not compare with embedding models such as BanglaBERT [21] or sentence encoders [5], and we did not measure LLM answer quality.`),
];

const conclusion = [
  h1('5. Conclusion'),
  p(`This paper presented Deen AI, a Bangla Islamic question-answering system that puts a small, versioned and human-reviewed retrieval layer in front of outside LLMs. The layer folds Bangla spelling variants, matches questions with TF-IDF over words, word pairs and letter 3-grams, and answers only when a coverage guard confirms that the new question asks the same thing as a reviewed one. On a held-out test set it gave no wrong answers with its default setting, answered ${pc(bal.coverage)} of new paraphrases and ${pc(R.replay.coverage)} of repeated questions by itself, and refused all ${negN} near-miss and out-of-scope questions. Without the guard, the same threshold doubled coverage but answered ${pc(ng.nearMissFalse, 0)} of near-miss questions wrongly. Each trained version answered more questions and none answered topics it had not learned, at about one millisecond per question on a desktop CPU.`),
  p('For a Bangla-speaking Muslim audience this gives a practical balance: known questions get a reviewed answer at once and at no cost, and new questions still get an LLM answer that admins can check and add to the next version. Future work should evaluate on real user questions, add Bangla sentence embeddings as a second matcher behind the same guard, learn the thresholds from reviewed traffic, and involve scholars in reviewing the knowledge base.'),
];

// ---------- references ----------
const REFS = [
  'Z. Ji, N. Lee, R. Frieske, T. Yu, D. Su, Y. Xu, E. Ishii, Y. J. Bang, A. Madotto, and P. Fung, “Survey of hallucination in natural language generation,” *ACM Comput. Surv.*, vol. 55, no. 12, 2023, doi: 10.1145/3571730.',
  'L. Huang et al., “A survey on hallucination in large language models: Principles, taxonomy, challenges, and open questions,” *ACM Trans. Inf. Syst.*, 2025, doi: 10.1145/3703155.',
  'P. Lewis et al., “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in *Proc. Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 33, 2020, pp. 9459–9474.',
  'V. Karpukhin, B. Oguz, S. Min, P. Lewis, L. Wu, S. Edunov, D. Chen, and W.-t. Yih, “Dense passage retrieval for open-domain question answering,” in *Proc. Conf. Empirical Methods Natural Lang. Process. (EMNLP)*, 2020, pp. 6769–6781, doi: 10.18653/v1/2020.emnlp-main.550.',
  'N. Reimers and I. Gurevych, “Sentence-BERT: Sentence embeddings using Siamese BERT-networks,” in *Proc. EMNLP-IJCNLP*, Hong Kong, China, 2019, pp. 3982–3992, doi: 10.18653/v1/D19-1410.',
  'S. Robertson and H. Zaragoza, “The probabilistic relevance framework: BM25 and beyond,” *Found. Trends Inf. Retr.*, vol. 3, no. 4, pp. 333–389, 2009, doi: 10.1561/1500000019.',
  'G. Salton and C. Buckley, “Term-weighting approaches in automatic text retrieval,” *Inf. Process. Manage.*, vol. 24, no. 5, pp. 513–523, 1988, doi: 10.1016/0306-4573(88)90021-0.',
  'P. Bojanowski, E. Grave, A. Joulin, and T. Mikolov, “Enriching word vectors with subword information,” *Trans. Assoc. Comput. Linguistics*, vol. 5, pp. 135–146, 2017, doi: 10.1162/tacl_a_00051.',
  'W. Sakata, T. Shibata, R. Tanaka, and S. Kurohashi, “FAQ retrieval using query-question similarity and BERT-based query-answer relevance,” in *Proc. 42nd Int. ACM SIGIR Conf. Res. Develop. Inf. Retr.*, Paris, France, 2019, doi: 10.1145/3331184.3331326.',
  'Y. Geifman and R. El-Yaniv, “Selective classification for deep neural networks,” in *Proc. Adv. Neural Inf. Process. Syst. (NIPS)*, vol. 30, 2017, pp. 4878–4887.',
  'P. Rajpurkar, R. Jia, and P. Liang, “Know what you don’t know: Unanswerable questions for SQuAD,” in *Proc. 56th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, Melbourne, VIC, Australia, 2018, pp. 784–789, doi: 10.18653/v1/P18-2124.',
  'A. Kamath, R. Jia, and P. Liang, “Selective question answering under domain shift,” in *Proc. 58th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, 2020, pp. 5684–5696, doi: 10.18653/v1/2020.acl-main.503.',
  'L. Chen, M. Zaharia, and J. Zou, “FrugalGPT: How to use large language models while reducing cost and improving performance,” *Trans. Mach. Learn. Res.*, 2024. [Online]. Available: https://arxiv.org/abs/2305.05176',
  'I. Ong et al., “RouteLLM: Learning to route LLMs with preference data,” in *Proc. Int. Conf. Learn. Represent. (ICLR)*, Singapore, 2025. [Online]. Available: https://arxiv.org/abs/2406.18665',
  'F. Bang, “GPTCache: An open-source semantic cache for LLM applications enabling faster answers and cost savings,” in *Proc. 3rd Workshop NLP Open Source Softw. (NLP-OSS)*, Singapore, 2023, pp. 212–218, doi: 10.18653/v1/2023.nlposs-1.24.',
  'R. Malhas, W. Mansour, and T. Elsayed, “Qur’an QA 2022: Overview of the first shared task on question answering over the Holy Qur’an,” in *Proc. 5th Workshop Open-Source Arabic Corpora Process. Tools (OSACT)*, Marseille, France, 2022, pp. 79–87.',
  'F. Atif, N. Askarbekuly, K. Darwish, and M. Choudhury, “Sacred or synthetic? Evaluating LLM reliability and abstention for religious questions,” in *Proc. AAAI/ACM Conf. AI, Ethics, Soc. (AIES)*, vol. 8, no. 1, 2025, pp. 217–226, doi: 10.1609/aies.v8i1.36543.',
  'E. Elmahjub, J. Qadir, A. Mushtaq, R. Naeem, I. Ghaznavi, and W. Iqbal, “IslamicLegalBench: Evaluating LLMs knowledge and reasoning of Islamic law across 1,200 years of Islamic pluralist legal traditions,” 2026, *arXiv:2602.21226*.',
  'P. Joshi, S. Santy, A. Budhiraja, K. Bali, and M. Choudhury, “The state and fate of linguistic diversity and inclusion in the NLP world,” in *Proc. 58th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, 2020, pp. 6282–6293, doi: 10.18653/v1/2020.acl-main.560.',
  'O. Sen et al., “Bangla natural language processing: A comprehensive analysis of classical, machine learning, and deep learning-based methods,” *IEEE Access*, vol. 10, pp. 38999–39044, 2022, doi: 10.1109/ACCESS.2022.3165563.',
  'A. Bhattacharjee, T. Hasan, W. Ahmad, K. S. Mubasshir, M. S. Islam, A. Iqbal, M. S. Rahman, and R. Shahriyar, “BanglaBERT: Language model pretraining and benchmarks for low-resource language understanding evaluation in Bangla,” in *Findings Assoc. Comput. Linguistics: NAACL*, Seattle, WA, USA, 2022, pp. 1318–1327, doi: 10.18653/v1/2022.findings-naacl.98.',
  'S. M. S. Ekram et al., “BanglaRQA: A benchmark dataset for under-resourced Bangla language reading comprehension-based question answering with diverse question-answer types,” in *Findings Assoc. Comput. Linguistics: EMNLP*, Abu Dhabi, UAE, 2022, pp. 2518–2532, doi: 10.18653/v1/2022.findings-emnlp.186.',
  'M. Kabir, M. S. Islam, M. T. R. Laskar, M. T. Nayeem, M. S. Bari, and E. Hoque, “BenLLM-Eval: A comprehensive evaluation into the potentials and pitfalls of large language models on Bengali NLP,” in *Proc. Joint Int. Conf. Comput. Linguistics, Lang. Resour. Eval. (LREC-COLING)*, Torino, Italy, 2024, pp. 2238–2252.',
  'X. Wu, L. Xiao, Y. Sun, J. Zhang, T. Ma, and L. He, “A survey of human-in-the-loop for machine learning,” *Future Gener. Comput. Syst.*, vol. 135, pp. 364–381, 2022, doi: 10.1016/j.future.2022.05.014.',
  'A. Asai, Z. Wu, Y. Wang, A. Sil, and H. Hajishirzi, “Self-RAG: Learning to retrieve, generate, and critique through self-reflection,” in *Proc. Int. Conf. Learn. Represent. (ICLR)*, Vienna, Austria, 2024. [Online]. Available: https://arxiv.org/abs/2310.11511',
];

const refs = [
  new Paragraph({ children: [run('References', { size: BODY })], alignment: AlignmentType.CENTER, spacing: { before: 200, after: 100 } }),
  ...REFS.map(
    (r, i) =>
      new Paragraph({
        children: [run(`[${i + 1}]\t`, { size: 16 }), ...runs(r, { size: 16 })],
        tabStops: [{ type: TabStopType.LEFT, position: 400 }],
        indent: { left: 400, hanging: 400 },
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 30, line: 200 },
      }),
  ),
];

// ---------- assemble ----------
const pageProps = (columns) => ({
  page: { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 900, right: 900, header: 500, footer: 500 } },
  column: columns > 1 ? { count: 2, space: 360, equalWidth: true } : { count: 1 },
});
const header = new Header({ children: [new Paragraph({ children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16 })], alignment: AlignmentType.RIGHT })] });

const doc = new Document({
  creator: 'Deen AI research',
  title: 'Answer Only When Sure: Bangla Islamic Question Answering',
  styles: { default: { document: { run: { font: FONT, size: BODY } } } },
  sections: [
    { properties: { ...pageProps(1) }, headers: { default: header }, children: front },
    {
      properties: { ...pageProps(2), type: SectionType.CONTINUOUS },
      children: [abstract, keywords, ...intro, ...related, caption('Table 1.', 'Comparison of related work', { before: 120, after: 60, keepNext: true }), T1, gap(), ...method],
    },
    { properties: { ...pageProps(1), type: SectionType.CONTINUOUS }, children: fig1 },
    {
      properties: { ...pageProps(2), type: SectionType.CONTINUOUS },
      children: [
        ...method2,
        caption('Table 2.', 'Research questions', { before: 60, after: 60, keepNext: true }), T2, gap(),
        ...setup,
        caption('Table 3.', 'Held-out test set', { before: 60, after: 60, keepNext: true }), T3, gap(),
        ...setup2,
        caption('Table 4.', 'Held-out questions answered correctly at a fixed budget of wrong answers (246 queries)', { before: 60, after: 60, keepNext: true }), T4, gap(),
        ...fig2,
        ...presetsText,
        caption('Table 5.', 'Fixed presets of the own AI', { before: 60, after: 60, keepNext: true }), T5, gap(),
        ...fig3,
        ...robust,
        caption('Table 6.', 'Learning across trained versions (balanced preset)', { before: 60, after: 60, keepNext: true }), T6, gap(),
        ...fig4,
        ...repeat,
        caption('Table 7.', 'Training time and time per question', { before: 60, after: 60, keepNext: true }), T7, gap(),
        ...fig5,
        ...verdicts,
        caption('Table 8.', 'Answers to the research questions', { before: 60, after: 60, keepNext: true }), T8, gap(),
        ...limits,
        ...conclusion,
        ...refs,
      ],
    },
  ],
});

const out = path.join(__dirname, 'Deen_AI_Paper.docx');
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(out, buf);
  console.log('written', out);
});
