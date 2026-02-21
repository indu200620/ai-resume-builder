import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import { HiMenu, HiX } from 'react-icons/hi';

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container">
                <Link to="/" className="navbar-logo">
                    <div className="logo-icon">📄</div>
                    ResumeAI
                </Link>

                <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
                    <a href="/#features">Features</a>
                    <a href="/#testimonials">Testimonials</a>
                    {user && <Link to="/dashboard">Dashboard</Link>}
                </div>

                <div className="navbar-actions">
                    {user ? (
                        <>
                            <Link to="/dashboard" className="btn btn-secondary btn-sm">Dashboard</Link>
                            <button onClick={handleLogout} className="btn btn-primary btn-sm">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
                            <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
                        </>
                    )}
                    <button className="navbar-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <HiX /> : <HiMenu />}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
