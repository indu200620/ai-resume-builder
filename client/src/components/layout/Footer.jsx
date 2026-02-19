import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <Link to="/" className="navbar-logo">
                            <div className="logo-icon">📄</div>
                            ResumeAI
                        </Link>
                        <p>Build stunning, ATS-friendly resumes powered by artificial intelligence. Land your dream job with confidence.</p>
                    </div>
                    <div className="footer-column">
                        <h4>Product</h4>
                        <a href="/#features">Features</a>
                        <a href="/#testimonials">Testimonials</a>
                        <Link to="/signup">Get Started</Link>
                    </div>
                    <div className="footer-column">
                        <h4>Resources</h4>
                        <a href="#">Resume Tips</a>
                        <a href="#">Career Guide</a>
                        <a href="#">Blog</a>
                    </div>
                    <div className="footer-column">
                        <h4>Company</h4>
                        <a href="#">About</a>
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} ResumeAI. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
