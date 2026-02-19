import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ResumePreview from '../components/templates/ResumePreview';
import { getPublicResume } from '../services/api';

const PublicResume = () => {
    const { shareId } = useParams();
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const { data } = await getPublicResume(shareId);
                setResume(data);
            } catch (err) {
                setError('Resume not found');
            } finally {
                setLoading(false);
            }
        };
        fetchResume();
    }, [shareId]);

    if (loading) return <div className="public-resume-page"><div className="spinner"></div></div>;
    if (error) return (
        <div className="public-resume-page">
            <div style={{ textAlign: 'center', color: '#666' }}>
                <h2>😕 {error}</h2>
                <p>This resume may have been removed or the link is invalid.</p>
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
