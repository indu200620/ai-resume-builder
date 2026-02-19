import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { HiSparkles, HiTemplate, HiShare, HiDocumentDownload, HiUpload, HiLightningBolt } from 'react-icons/hi';

const features = [
    { icon: <HiSparkles />, title: 'AI-Powered Writing', desc: 'Let AI craft compelling professional summaries and job descriptions that beat ATS systems.' },
    { icon: <HiTemplate />, title: 'Multiple Templates', desc: 'Choose from beautifully designed templates — Professional, Modern, or Minimal.' },
    { icon: <HiShare />, title: 'Shareable Links', desc: 'Generate a unique live URL for your resume that anyone can view online.' },
    { icon: <HiDocumentDownload />, title: 'PDF Export', desc: 'Download your resume as a polished PDF ready to submit to any employer.' },
    { icon: <HiUpload />, title: 'Upload & Parse', desc: 'Upload an existing PDF resume and let AI automatically fill in all your details.' },
    { icon: <HiLightningBolt />, title: 'Real-time Preview', desc: 'See your resume update instantly as you type with a live side-by-side preview.' },
];

const testimonials = [
    { name: 'Sarah K.', role: 'Product Manager', text: 'ResumeAI completely transformed my job search. The AI suggestions made my resume stand out and I landed 3 interviews in the first week!', initials: 'SK' },
    { name: 'James L.', role: 'Software Engineer', text: 'The templates are gorgeous and the AI enhancement feature is a game-changer. I went from zero callbacks to multiple offers.', initials: 'JL' },
    { name: 'Priya M.', role: 'UX Designer', text: 'Being able to share my resume via a link was incredibly useful for networking. The whole experience feels premium and polished.', initials: 'PM' },
];

const Landing = () => {
    return (
        <>
            <Navbar />

            {/* Hero */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <div className="hero-badge">
                            <span className="badge-dot"></span>
                            AI-Powered Resume Builder
                        </div>
                        <h1>
                            Build Your Perfect<br />
                            <span>Resume with AI</span>
                        </h1>
                        <p className="hero-description">
                            Create stunning, ATS-optimized resumes in minutes. Our AI helps you write compelling content, choose the perfect template, and share your resume with the world.
                        </p>
                        <div className="hero-buttons">
                            <Link to="/signup" className="btn btn-primary btn-lg">
                                Start Building Free
                            </Link>
                            <a href="#features" className="btn btn-secondary btn-lg">
                                Learn More
                            </a>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <div className="hero-stat-value">10K+</div>
                                <div className="hero-stat-label">Resumes Created</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-value">95%</div>
                                <div className="hero-stat-label">ATS Pass Rate</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-value">3x</div>
                                <div className="hero-stat-label">More Interviews</div>
                            </div>
                        </div>
                    </div>
                    <div className="hero-visual">
                        <div className="hero-mockup">
                            <div className="mockup-header">
                                <span className="mockup-dot"></span>
                                <span className="mockup-dot"></span>
                                <span className="mockup-dot"></span>
                            </div>
                            <div className="mockup-content">
                                <div className="mockup-sidebar">
                                    <div className="mockup-sidebar-item"></div>
                                    <div className="mockup-sidebar-item" style={{ width: '85%' }}></div>
                                    <div className="mockup-sidebar-item" style={{ width: '60%' }}></div>
                                    <div className="mockup-sidebar-item" style={{ width: '90%' }}></div>
                                    <div className="mockup-sidebar-item" style={{ width: '50%' }}></div>
                                    <div className="mockup-sidebar-item" style={{ width: '75%' }}></div>
                                </div>
                                <div className="mockup-main">
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                    <div className="mockup-line"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="features section" id="features">
                <div className="container">
                    <h2 className="section-title">Powerful Features</h2>
                    <p className="section-subtitle">
                        Everything you need to create a professional resume that gets you hired.
                    </p>
                    <div className="features-grid">
                        {features.map((f, i) => (
                            <div key={i} className="card feature-card animate-in" style={{ animationDelay: `${i * 0.1}s` }}>
                                <div className="feature-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="section" id="testimonials">
                <div className="container">
                    <h2 className="section-title">Loved by Job Seekers</h2>
                    <p className="section-subtitle">
                        Join thousands who've transformed their careers with ResumeAI.
                    </p>
                    <div className="testimonials-grid">
                        {testimonials.map((t, i) => (
                            <div key={i} className="card testimonial-card animate-in" style={{ animationDelay: `${i * 0.1}s` }}>
                                <div className="testimonial-quote">"</div>
                                <p className="testimonial-text">{t.text}</p>
                                <div className="testimonial-author">
                                    <div className="testimonial-avatar">{t.initials}</div>
                                    <div className="testimonial-info">
                                        <h4>{t.name}</h4>
                                        <p>{t.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="cta section">
                <div className="container">
                    <div className="cta-box">
                        <h2>Ready to Land Your Dream Job?</h2>
                        <p>Create your AI-powered resume in minutes and start getting more interviews.</p>
                        <Link to="/signup" className="btn btn-lg">
                            Get Started — It's Free
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </>
    );
};

export default Landing;
