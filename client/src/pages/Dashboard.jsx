import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { getResumes, createResume, deleteResume as deleteResumeAPI, uploadResumePDF, parseResumeAI, createResume as createResumeAPI, updateResume } from '../services/api';
import { HiPlus, HiPencil, HiTrash, HiUpload } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [uploading, setUploading] = useState(false);
    const fileRef = useRef(null);

    useEffect(() => {
        fetchResumes();
    }, []);

    const fetchResumes = async () => {
        try {
            const { data } = await getResumes();
            setResumes(data);
        } catch (err) {
            toast.error('Failed to load resumes');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!newTitle.trim()) return toast.error('Please enter a title');
        try {
            const { data } = await createResume({ title: newTitle });
            setShowModal(false);
            setNewTitle('');
            navigate(`/editor/${data._id}`);
        } catch (err) {
            toast.error('Failed to create resume');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resume?')) return;
        try {
            await deleteResumeAPI(id);
            setResumes(resumes.filter((r) => r._id !== id));
            toast.success('Resume deleted');
        } catch (err) {
            toast.error('Failed to delete resume');
        }
    };

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('resume', file);
            const { data: uploadData } = await uploadResumePDF(formData);
            const { data: parsedData } = await parseResumeAI({ text: uploadData.text });
            const { data: newResume } = await createResumeAPI({ title: file.name.replace('.pdf', '') });
            await updateResume(newResume._id, { ...parsedData, title: file.name.replace('.pdf', '') });
            toast.success('Resume uploaded and parsed!');
            navigate(`/editor/${newResume._id}`);
        } catch (err) {
            toast.error('Failed to upload resume');
        } finally {
            setUploading(false);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <>
            <Navbar />
            <div className="dashboard">
                <div className="container">
                    <div className="dashboard-header">
                        <div>
                            <h1>My Resumes</h1>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Welcome back, {user?.name}!</p>
                        </div>
                        <div className="dashboard-actions">
                            <input type="file" ref={fileRef} accept=".pdf" onChange={handleUpload} style={{ display: 'none' }} />
                            <button className="btn btn-secondary" onClick={() => fileRef.current?.click()} disabled={uploading}>
                                <HiUpload /> {uploading ? 'Processing...' : 'Upload PDF'}
                            </button>
                            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                                <HiPlus /> New Resume
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container"><div className="spinner"></div></div>
                    ) : (
                        <div className="resumes-grid">
                            <div className="card create-card" onClick={() => setShowModal(true)}>
                                <div className="create-card-icon"><HiPlus /></div>
                                <p>Create New Resume</p>
                            </div>
                            {resumes.map((resume) => (
                                <div key={resume._id} className="card resume-card">
                                    <div className="resume-card-preview" onClick={() => navigate(`/editor/${resume._id}`)} style={{ cursor: 'pointer' }}>
                                        <div className="resume-card-preview-content">
                                            <div className="preview-line"></div>
                                            <div className="preview-line"></div>
                                            <div className="preview-line"></div>
                                            <div className="preview-line"></div>
                                            <div className="preview-line"></div>
                                        </div>
                                    </div>
                                    <h3>{resume.title}</h3>
                                    <div className="resume-card-meta">
                                        <span className="resume-card-date">{formatDate(resume.updatedAt)}</span>
                                        <div className="resume-card-actions">
                                            <button className="btn-icon" title="Edit" onClick={() => navigate(`/editor/${resume._id}`)}><HiPencil /></button>
                                            <button className="btn-icon" title="Delete" onClick={() => handleDelete(resume._id)} style={{ color: '#FF4757' }}><HiTrash /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal glass" onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Resume</h2>
                        <div className="form-group">
                            <label className="form-label">Resume Title</label>
                            <input type="text" className="form-input" placeholder="e.g. Frontend Developer Resume" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreate}>Create</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Dashboard;
