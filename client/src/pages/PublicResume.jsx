import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ResumePreview from '../components/templates/ResumePreview';
import { getPublicResume, verifySharePin } from '../services/api';
import { HiLockClosed } from 'react-icons/hi';
import toast from 'react-hot-toast';

const PublicResume = () => {
    const { shareId } = useParams();
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [requiresPin, setRequiresPin] = useState(false);
    const [pinMeta, setPinMeta] = useState({});
    const [pin, setPin] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [pinError, setPinError] = useState('');

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const { data } = await getPublicResume(shareId);
                if (data.requiresPin) {
                    setRequiresPin(true);
                    setPinMeta(data);
                } else {
                    setResume(data);
                }
            } catch (err) {
                setError('Resume not found');
            } finally {
                setLoading(false);
            }
        };
        fetchResume();
    }, [shareId]);

    const handleVerifyPin = async (e) => {
        e.preventDefault();
        if (pin.length < 4) return;
        setVerifying(true);
        setPinError('');
        try {
            const { data } = await verifySharePin(shareId, pin);
            setResume(data);
            setRequiresPin(false);
        } catch (err) {
            setPinError('Incorrect PIN. Please try again.');
            setPin('');
            toast.error('Incorrect PIN');
        } finally {
            setVerifying(false);
        }
    };

    if (loading) return <div className="public-resume-page"><div className="spinner"></div></div>;

    if (error) return (
        <div className="public-resume-page">
            <div style={{ textAlign: 'center', color: '#666' }}>
                <h2>😕 {error}</h2>
                <p>This resume may have been removed or the link is invalid.</p>
            </div>
        </div>
    );

    // PIN Entry Screen
    if (requiresPin) return (
        <div className="public-resume-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass" style={{
                maxWidth: '420px', width: '100%', padding: '40px', borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
            }}>
                <div style={{
                    width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(135deg, #FF6B9D, #6C63FF)', margin: '0 auto 20px',
                }}>
                    <HiLockClosed style={{ fontSize: '1.8rem', color: '#fff' }} />
                </div>

                <h2 style={{ marginBottom: '8px' }}>This Resume is Private</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '6px' }}>
                    {pinMeta.personalInfo?.fullName
                        ? `${pinMeta.personalInfo.fullName}'s resume requires a PIN to view.`
                        : 'This resume requires a PIN to view.'}
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '24px' }}>
                    Ask the owner for the access PIN.
                </p>

                <form onSubmit={handleVerifyPin}>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <input
                            className="form-input"
                            type="text"
                            maxLength={6}
                            placeholder="● ● ● ●"
                            value={pin}
                            onChange={(e) => { setPin(e.target.value.replace(/[^0-9]/g, '')); setPinError(''); }}
                            autoFocus
                            style={{
                                letterSpacing: '0.5em', fontSize: '1.5rem', textAlign: 'center', fontWeight: 700,
                                padding: '14px', border: pinError ? '2px solid #FF4757' : undefined,
                            }}
                        />
                    </div>

                    {pinError && (
                        <p style={{ color: '#FF4757', fontSize: '0.85rem', marginBottom: '16px' }}>
                            {pinError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '14px' }}
                        disabled={pin.length < 4 || verifying}
                    >
                        {verifying ? 'Verifying...' : 'Unlock Resume'}
                    </button>
                </form>
            </div>
        </div>
    );

    return (
        <div className="public-resume-page">
            <div className="public-resume-container">
                <ResumePreview resume={resume} template={resume?.template} />
            </div>
        </div>
    );
};

export default PublicResume;
