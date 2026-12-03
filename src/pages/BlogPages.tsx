import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

const AWARENESS_THEME_ORDER = [
  'Preventive Healthcare',
  'General Wellness',
  "Women's Health",
  'Child Healthcare',
  'Seasonal Health Awareness',
  'Lifestyle & Nutrition',
];

export function BlogListPage() {
  const { articles } = useHospital();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCat);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    setCategory(paramCat || 'All');
  }, [searchParams]);

  const categories = useMemo(() => {
    const dynamicCats = articles.map((a) => a.category);
    const ordered = AWARENESS_THEME_ORDER.filter((theme) =>
      dynamicCats.some((c) => c.toLowerCase() === theme.toLowerCase())
    );
    const extras = dynamicCats.filter(
      (c) => !ordered.some((o) => o.toLowerCase() === c.toLowerCase())
    );
    return ['All', ...Array.from(new Set([...ordered, ...extras]))];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat = category === 'All' || a.category.toLowerCase() === category.toLowerCase();
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [articles, category, search]);

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    if (nextCat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: nextCat });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Health Awareness (${articles.length} Articles) | Sunand Hospital`}
        description="Read medically responsible awareness articles covering preventive healthcare, general wellness, women's health, child healthcare, seasonal health awareness, and nutrition at Sunand Hospital."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Health Awareness' }]} />

      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Health Awareness &amp; Preventive Education · Reviewed Before Publication
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Health Awareness Library
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          Educational articles across preventive healthcare, general wellness, women&apos;s health, child healthcare, seasonal health awareness, and lifestyle nutrition. Content is subject to clinical review prior to publication and complements direct medical consultation.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search health awareness topics..."
            aria-label="Search health awareness articles"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          aria-label="Filter articles by topic"
          className="px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#192C43]"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? `All Topics (${articles.length})` : c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-1 sm:pb-0 mb-8">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => handleCategoryChange(c)}
            className={`shrink-0 whitespace-nowrap min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              category.toLowerCase() === c.toLowerCase()
                ? 'bg-[#12365B] text-white border-[#12365B]'
                : 'bg-white text-[#4A627D] border-slate-200 hover:border-[#2878B9] hover:text-[#12365B]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-semibold text-[#12365B] mb-2">No articles match your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              handleCategoryChange('All');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2878B9] rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => (
            <Link
              key={art.id}
              to={`/blog/${art.slug}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#2878B9]/60 transition-colors"
            >
              <div>
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <HospitalImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#2878B9] font-semibold mb-2 tabular-nums">
                    {art.category} · {art.publishedDate} · {art.readingTimeMinutes} min read
                  </p>
                  <h2 className="text-lg font-bold text-[#12365B] group-hover:text-[#2878B9] mb-2">
                    {art.title}
                  </h2>
                  <p className="text-sm text-[#192C43]/80 leading-relaxed mb-3">{art.excerpt}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 text-xs text-[#4A627D]">
                {art.authorName} · {art.medicalReviewStatus}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { articles, departments, settings } = useHospital();
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#12365B] mb-2">Article not found</h1>
        <Link to="/blog" className="text-sm font-semibold text-[#2878B9]">
          ← Return to Health Awareness Library
        </Link>
      </div>
    );
  }

  const related = articles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => (a.category === article.category ? -1 : b.category === article.category ? 1 : 0))
    .slice(0, 3);

  const suggestedDept = article.suggestedDepartmentSlug
    ? departments.find((d) => d.slug === article.suggestedDepartmentSlug)
    : undefined;

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedDate,
    author: {
      '@type': 'Organization',
      name: article.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: hospitalName,
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${article.title} | Health Awareness — ${hospitalName}`}
        description={article.excerpt}
        schema={articleSchema}
        type="article"
      />

      <Breadcrumbs items={[{ label: 'Health Awareness', to: '/blog' }, { label: article.title }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {article.sections && article.sections.length > 0 && (
          <aside className="lg:col-span-4 lg:order-2 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-bold text-[#12365B] mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                In This Article
              </p>
              <nav aria-label="Table of contents" className="space-y-2">
                {article.sections.map((sec, idx) => (
                  <a
                    key={sec.heading}
                    href={`#section-${idx}`}
                    className="block text-xs text-[#2878B9] hover:text-[#12365B] font-medium leading-snug"
                  >
                    {idx + 1}. {sec.heading}
                  </a>
                ))}
              </nav>
            </div>

            {suggestedDept && (
              <div className="bg-[#12365B] text-white rounded-xl p-5 space-y-3">
                <p className="text-xs font-semibold text-[#D6B56D]">Relevant Speciality</p>
                <h2 className="text-base font-bold">{suggestedDept.name}</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{suggestedDept.shortDescription}</p>
                <div className="pt-1 flex flex-col gap-2">
                  <Link
                    to={`/book-appointment?departmentId=${suggestedDept.id}`}
                    className="px-4 py-2 text-xs font-semibold text-center bg-[#16A6A1] hover:bg-[#2878B9] rounded-lg transition-colors"
                  >
                    Request {suggestedDept.name} Appointment
                  </Link>
                  <Link
                    to={`/departments/${suggestedDept.slug}`}
                    className="text-xs text-center text-slate-200 hover:text-white underline"
                  >
                    Explore Speciality Overview
                  </Link>
                </div>
              </div>
            )}
          </aside>
        )}

        <article
          className={`${
            article.sections && article.sections.length > 0 ? 'lg:col-span-8 lg:order-1' : 'lg:col-span-12'
          } bg-white rounded-xl border border-slate-200 overflow-hidden`}
        >
          <div className="aspect-[16/9] max-h-[380px] bg-slate-100">
            <HospitalImage src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
          <div className="p-6 sm:p-10 space-y-6">
            <div>
              <p className="text-xs text-[#4A627D] mb-2 tabular-nums">
                {article.category} · {article.publishedDate} · {article.readingTimeMinutes} min read
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
                {article.title}
              </h1>
              <p className="text-xs font-medium text-[#2878B9] pb-5 border-b border-slate-200">
                Author: {article.authorName} ({article.authorRole}) · {article.medicalReviewStatus}
              </p>
            </div>

            {article.keyTakeaways && article.keyTakeaways.length > 0 && (
              <div className="p-5 bg-[#F4F8FC] rounded-xl border border-slate-200">
                <h2 className="text-sm font-bold text-[#12365B] mb-2.5">Key Takeaways</h2>
                <ul className="space-y-1.5 text-sm text-[#192C43]/90">
                  {article.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {article.sections && article.sections.length > 0 ? (
              <div className="space-y-7">
                {article.sections.map((sec, idx) => (
                  <section key={sec.heading} id={`section-${idx}`} className="scroll-mt-24 space-y-2.5">
                    <h2 className="text-xl font-bold text-[#12365B]">{sec.heading}</h2>
                    <p className="text-base text-[#192C43]/90 leading-relaxed">{sec.body}</p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-1.5 text-sm text-[#192C43]/85 pl-4 list-disc">
                        {sec.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <div className="space-y-4 text-base text-[#192C43]/90 leading-relaxed">
                {article.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}

            {article.whenToSeekCare && (
              <div className="p-5 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#12365B] mb-1">When to Seek In-Person Medical Care</h2>
                  <p className="text-sm text-[#192C43]/90 leading-relaxed">{article.whenToSeekCare}</p>
                </div>
              </div>
            )}

            {suggestedDept && (
              <div className="p-5 bg-[#F4F8FC] rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#2878B9]">Need In-Person Evaluation?</p>
                  <p className="text-sm font-bold text-[#12365B]">
                    Request a consultation with {suggestedDept.name}
                  </p>
                </div>
                <Link
                  to={`/book-appointment?departmentId=${suggestedDept.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg whitespace-nowrap self-start"
                >
                  Book Slot <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

            <div className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 text-xs text-[#4A627D]">
              <strong>Medical Review &amp; Disclaimer:</strong> This health awareness article is provided for general preventive education only and must be reviewed prior to clinical publication. Always consult a qualified doctor in person for individual diagnosis or treatment decisions.
            </div>
          </div>
        </article>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold text-[#12365B] mb-4">Related Health Awareness Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {related.map((r) => (
            <Link key={r.id} to={`/blog/${r.slug}`} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-[#2878B9]/60">
              <p className="text-xs text-[#4A627D] mb-1 tabular-nums">
                {r.category} · {r.readingTimeMinutes} min read
              </p>
              <p className="text-sm font-bold text-[#12365B]">{r.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
