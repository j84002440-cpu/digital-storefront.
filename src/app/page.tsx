import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  FileText,
  Globe2,
  Heart,
  LayoutTemplate,
  LockKeyhole,
  Palette,
  Play,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { CreatorDashboardPreview, StorefrontPreview } from "@/components/marketing/homepage-previews";
import { SiteHeader } from "@/components/ui/site-header";

export const metadata: Metadata = {
  title: "Digital Storefront — Your digital store, your brand",
  description:
    "Create your store, share your link, and sell digital products with a storefront built for creators.",
};

const categories = [
  { title: "E-Books & Guides", detail: "Share what you know", icon: BookOpen, tone: "category-sage" },
  { title: "Templates", detail: "Make work feel easier", icon: LayoutTemplate, tone: "category-peach" },
  { title: "Wallpapers", detail: "A little screen refresh", icon: Sparkles, tone: "category-lilac" },
  { title: "Digital Planners", detail: "Plan your next big thing", icon: FileText, tone: "category-sky" },
  { title: "Design Resources", detail: "Assets for creative minds", icon: Palette, tone: "category-yellow" },
  { title: "Online Courses", detail: "Teach at your own pace", icon: Play, tone: "category-rose" },
];

const steps = [
  {
    number: "01",
    title: "Make it yours",
    text: "Choose your store name, add your brand, and make a home for everything you create.",
    icon: WandSparkles,
  },
  {
    number: "02",
    title: "Add your products",
    text: "Upload your digital products, set a price, and give each one a clear, thoughtful description.",
    icon: FileText,
  },
  {
    number: "03",
    title: "Share your link",
    text: "Put your storefront in your bio, send it to your audience, and grow from there.",
    icon: ArrowUpRight,
  },
];

const features = [
  {
    title: "A storefront that feels like you",
    text: "Bring your colors, products, and point of view together in one polished shop.",
    icon: Palette,
  },
  {
    title: "A smoother way to sell",
    text: "Give customers a clear path from discovering your work to choosing a product.",
    icon: CreditCard,
  },
  {
    title: "Digital delivery, made simple",
    text: "Set up your digital products for an easy, convenient customer experience.",
    icon: Globe2,
  },
  {
    title: "Know what’s working",
    text: "See a helpful overview of store visits, orders, and your top products.",
    icon: BarChart3,
  },
  {
    title: "Your products, all in one place",
    text: "Keep your downloads and product details organized as your catalog grows.",
    icon: LockKeyhole,
  },
  {
    title: "Ready whenever inspiration strikes",
    text: "Your storefront gives your audience one easy-to-find place to shop.",
    icon: Clock3,
  },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    summary: "A simple start for your first digital product.",
    features: ["One storefront", "Up to 5 products", "Essential store insights"],
    featured: false,
  },
  {
    name: "Creator",
    price: "$19",
    summary: "More room to grow your catalog and your audience.",
    features: ["Unlimited products", "Branded storefront", "Sales analytics", "Customer insights"],
    featured: true,
  },
  {
    name: "Studio",
    price: "$49",
    summary: "Extra space for a growing creative business.",
    features: ["Everything in Creator", "Multiple product collections", "Advanced insights", "Team-ready workspace"],
    featured: false,
  },
];

const faqs = [
  {
    question: "What can I sell on Digital Storefront?",
    answer:
      "Share digital products such as e-books, guides, templates, wallpapers, planners, design resources, and online courses.",
  },
  {
    question: "Do I need a website to get started?",
    answer:
      "No. Your storefront gives your products a dedicated home and a link you can share with your audience.",
  },
  {
    question: "How do customers get their digital products?",
    answer:
      "Digital Storefront is designed around a convenient digital purchase experience. Product delivery and payment integrations depend on the services enabled for your store.",
  },
  {
    question: "Can I start with the free plan?",
    answer:
      "Yes. The Starter plan is a way to begin with a small catalog and decide what you need as your store grows.",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <SiteHeader />

      <section id="top" className="home-hero">
        <div className="container-shell home-hero-grid">
          <div className="home-hero-copy">
            <p className="eyebrow"><Sparkles size={14} /> A home for what you create</p>
            <h1>
              Your Digital Store.
              <span>Your Brand.</span>
              <span className="home-hero-highlight">Your Success.</span>
            </h1>
            <p className="home-hero-tagline">
              Create Your Store. Share Your Link. Sell Digital Products.
            </p>
            <p className="home-hero-description">
              Turn your ideas into a beautiful online shop, and give every digital
              product a place to shine.
            </p>
            <div className="home-hero-actions">
              <Link className="button button-primary home-primary-cta" href="/signup">
                Get started free <ArrowRight size={17} />
              </Link>
              <a className="home-secondary-cta" href="#how-it-works">
                See how it works <ChevronRight size={16} />
              </a>
            </div>
            <div className="home-hero-proof">
              <span><Check size={15} /> No code needed</span>
              <span><Check size={15} /> Made for digital goods</span>
            </div>
          </div>
          <div className="home-storefront-wrap">
            <div className="home-hero-orb home-hero-orb-one" />
            <div className="home-hero-orb home-hero-orb-two" />
            <StorefrontPreview />
            <div className="home-floating-note">
              <span className="home-floating-note-icon"><Heart size={16} fill="currentColor" /></span>
              <span><strong>A little shop, all yours</strong><small>Made to feel like your brand</small></span>
            </div>
          </div>
        </div>
        <div className="container-shell home-social-proof">
          <span>Everything you need to sell what you make</span>
          <span className="home-proof-separator" />
          <span>One link. Your whole catalog.</span>
          <span className="home-proof-separator" />
          <span>Built for independent creators</span>
        </div>
      </section>

      <section id="categories" className="home-categories section-pad">
        <div className="container-shell">
          <div className="home-section-heading home-section-heading-split">
            <div>
              <p className="eyebrow">Your ideas belong here</p>
              <h2>Make room for what you make.</h2>
            </div>
            <p className="home-section-intro">
              From your first download to your next big launch, bring all your
              digital goods together in one lovely little storefront.
            </p>
          </div>
          <div className="home-category-grid">
            {categories.map(({ title, detail, icon: Icon, tone }) => (
              <a className="home-category-card" href="#start" key={title}>
                <span className={`home-category-art ${tone}`}>
                  <Icon size={28} strokeWidth={1.7} />
                  <span className="home-category-art-sparkle"><Sparkles size={14} /></span>
                </span>
                <span className="home-category-copy">
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>
                <ChevronRight className="home-category-arrow" size={18} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="home-how section-pad">
        <div className="container-shell">
          <div className="home-section-heading home-section-heading-centered">
            <p className="eyebrow">Easy as one, two, three</p>
            <h2>Your next chapter starts here.</h2>
            <p className="home-section-intro">
              Less setup. More time for the work you love.
            </p>
          </div>
          <div className="home-steps-grid">
            {steps.map(({ number, title, text, icon: Icon }) => (
              <article className="home-step-card" key={number}>
                <div className="home-step-top">
                  <span className="home-step-icon"><Icon size={21} /></span>
                  <span className="home-step-number">{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="home-features section-pad">
        <div className="container-shell">
          <div className="home-section-heading home-section-heading-centered">
            <p className="eyebrow">The good stuff, built in</p>
            <h2>Everything you need to make it yours.</h2>
            <p className="home-section-intro">
              Thoughtful tools to help you turn your creativity into a digital business.
            </p>
          </div>
          <div className="home-feature-grid">
            {features.map(({ title, text, icon: Icon }) => (
              <article className="home-feature-card" key={title}>
                <span className="home-feature-icon"><Icon size={21} strokeWidth={1.8} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-dashboard-section section-pad" aria-labelledby="dashboard-heading">
        <div className="container-shell home-dashboard-grid">
          <div className="home-dashboard-copy">
            <p className="eyebrow">Your shop at a glance</p>
            <h2 id="dashboard-heading">A little less guesswork. A lot more clarity.</h2>
            <p>
              See your products, orders, and store activity in one calm, clear
              workspace. Spend less time piecing things together and more time
              making your next great thing.
            </p>
            <ul>
              <li><Check size={16} /> Keep your products organized</li>
              <li><Check size={16} /> Follow your store’s momentum</li>
              <li><Check size={16} /> Spot what customers love</li>
            </ul>
            <Link className="home-text-link" href="/dashboard">
              Sign in to your dashboard <ArrowRight size={16} />
            </Link>
          </div>
          <CreatorDashboardPreview />
        </div>
      </section>

      <section id="pricing" className="home-pricing section-pad">
        <div className="container-shell">
          <div className="home-section-heading home-section-heading-centered">
            <p className="eyebrow">Straightforward pricing</p>
            <h2>Start small. Grow your way.</h2>
            <p className="home-section-intro">
              Pick a plan that feels right for where you are today.
            </p>
          </div>
          <div className="home-pricing-grid">
            {plans.map(({ name, price, summary, features: planFeatures, featured }) => (
              <article className={`home-plan-card${featured ? " is-featured" : ""}`} key={name}>
                {featured && <span className="home-plan-badge">Most popular</span>}
                <p className="home-plan-name">{name}</p>
                <div className="home-plan-price">
                  <strong>{price}</strong><span> / month</span>
                </div>
                <p className="home-plan-summary">{summary}</p>
                <Link
                  className={`button ${featured ? "button-primary" : "button-secondary"} home-plan-cta`}
                  href="/signup"
                >
                  {name === "Starter" ? "Start for free" : `Choose ${name}`}
                  <ArrowRight size={16} />
                </Link>
                <p className="home-plan-includes">What’s included</p>
                <ul>
                  {planFeatures.map((feature) => (
                    <li key={feature}><Check size={15} /> {feature}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="home-pricing-note">
            Plan details are illustrative. Billing and payment features are not connected in this demo.
          </p>
        </div>
      </section>

      <section id="faq" className="home-faq section-pad">
        <div className="container-shell home-faq-grid">
          <div>
            <p className="eyebrow">A few good questions</p>
            <h2>Curious? We’ve got you.</h2>
            <p className="home-faq-aside">
              Here are a few things creators often wonder before getting started.
            </p>
          </div>
          <div className="home-faq-list">
            {faqs.map(({ question, answer }) => (
              <details className="home-faq-item" key={question}>
                <summary>{question}<ChevronRight size={18} /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="start" className="home-final-cta">
        <div className="container-shell">
          <div className="home-final-cta-inner">
            <div>
              <p className="eyebrow">Your next chapter is yours to make</p>
              <h2>See what your next chapter could look like.</h2>
              <p>Create your free account and start building a storefront that’s yours.</p>
            </div>
            <Link className="button home-final-cta-button" href="/signup">
              Create your account <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="container-shell">
          <div className="home-footer-main">
            <div className="home-footer-brand">
              <a className="home-footer-logo" href="#top">
                <span className="home-footer-mark"><Sparkles size={17} /></span>
                Digital Storefront
              </a>
              <p>A little corner of the internet for everything you create.</p>
            </div>
            <div className="home-footer-links">
              <div>
                <strong>Explore</strong>
                <a href="#categories">Categories</a>
                <a href="#features">Features</a>
                <a href="#pricing">Pricing</a>
              </div>
              <div>
                <strong>Get to know us</strong>
                <a href="#how-it-works">How it works</a>
                <a href="#faq">FAQs</a>
                <Link href="/dashboard">Creator dashboard</Link>
              </div>
            </div>
          </div>
          <div className="home-footer-bottom">
            <span>© 2026 Digital Storefront. Made for makers.</span>
            <a href="#top">Back to top <ArrowUpRight size={14} /></a>
          </div>
        </div>
      </footer>
    </main>
  );
}
