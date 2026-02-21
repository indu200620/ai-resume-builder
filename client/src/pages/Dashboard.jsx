import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar';
import { getResumes, createResume, deleteResume as deleteResumeAPI, uploadResumePDF, parseResumeAI, updateResume } from '../services/api';
import { HiPlus, HiPencil, HiTrash, HiUpload, HiDocumentText, HiCloudUpload } from 'react-icons/hi';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [uploadState, setUploadState] = useState({ step: 'idle', file: null });
    const [dragActive, setDragActive] = useState(false);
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
            setShowCreateModal(false);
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

    const processUpload = async (file) => {
        if (!file || file.type !== 'application/pdf') {
            toast.error('Please upload a PDF file');
            return;
        }

        setUploadState({ step: 'uploading', file });

        try {
            // Step 1: Upload PDF and extract text
            const formData = new FormData();
            formData.append('resume', file);
            const { data: uploadData } = await uploadResumePDF(formData);

            if (!uploadData.text || uploadData.text.trim().length === 0) {
                throw new Error('Could not extract text from PDF');
            }

            setUploadState({ step: 'parsing', file });

            // Step 2: Parse with AI or regex fallback (server handles both)
            const { data: parsedData } = await parseResumeAI({ text: uploadData.text });
            setUploadState({ step: 'creating', file });

            // Step 3: Create resume with parsed data
            const title = parsedData.personalInfo?.fullName
                ? `${parsedData.personalInfo.fullName}'s Resume`
                : file.name.replace('.pdf', '').replace(/[_-]/g, ' ');

            const { data: newResume } = await createResume({ title });

            // Build the update data, ensuring all fields are properly mapped
            const updateData = {
                title,
                personalInfo: {
                    fullName: parsedData.personalInfo?.fullName || '',
                    email: parsedData.personalInfo?.email || '',
                    phone: parsedData.personalInfo?.phone || '',
                    location: parsedData.personalInfo?.location || '',
                    linkedin: parsedData.personalInfo?.linkedin || '',
                    portfolio: parsedData.personalInfo?.portfolio || '',
                    jobTitle: parsedData.personalInfo?.jobTitle || '',
                },
                summary: parsedData.summary || '',
                experience: Array.isArray(parsedData.experience) ? parsedData.experience : [],
                education: Array.isArray(parsedData.education) ? parsedData.education : [],
                projects: Array.isArray(parsedData.projects) ? parsedData.projects : [],
                skills: Array.isArray(parsedData.skills) ? parsedData.skills : [],
            };

            await updateResume(newResume._id, updateData);

            setUploadState({ step: 'done', file });

            // Show what was extracted
            const extracted = [];
            if (updateData.personalInfo.fullName) extracted.push('name');
            if (updateData.personalInfo.email) extracted.push('email');
            if (updateData.experience.length) extracted.push(`${updateData.experience.length} jobs`);
            if (updateData.education.length) extracted.push(`${updateData.education.length} education`);
            if (updateData.skills.length) extracted.push(`${updateData.skills.length} skills`);
            if (updateData.projects.length) extracted.push(`${updateData.projects.length} projects`);

            toast.success(`Resume imported! Extracted: ${extracted.join(', ') || 'basic info'}`);

            setTimeout(() => {
                setShowUploadModal(false);
                setUploadState({ step: 'idle', file: null });
                navigate(`/editor/${newResume._id}`);
            }, 1200);
        } catch (err) {
            console.error('Upload error:', err);
            setUploadState({ step: 'error', file });
            toast.error(err.response?.data?.message || err.message || 'Failed to process resume');
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) processUpload(file);
    };

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
        else if (e.type === 'dragleave') setDragActive(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processUpload(e.dataTransfer.files[0]);
        }
    }, []);

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const uploadSteps = [
        { key: 'uploading', label: 'Uploading PDF', icon: '📤' },
        { key: 'parsing', label: 'Extracting Resume Data', icon: '🔍' },
        { key: 'creating', label: 'Creating Resume', icon: '✨' },
        { key: 'done', label: 'Done!', icon: '✅' },
    ];

    const getStepStatus = (stepKey) => {
        const order = ['uploading', 'parsing', 'creating', 'done'];
        const currentIdx = order.indexOf(uploadState.step);
        const stepIdx = order.indexOf(stepKey);
        if (stepIdx < currentIdx) return 'completed';
        if (stepIdx === currentIdx) return 'active';
        return 'pending';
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
                            <button className="btn btn-secondary" onClick={() => setShowUploadModal(true)}>
                                <HiUpload /> Upload Resume
                            </button>
                            <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                                <HiPlus /> New Resume
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container"><div className="spinner"></div></div>
                    ) : (
                        <div className="resumes-grid">
                            <div className="card create-card" onClick={() => setShowCreateModal(true)}>
                                <div className="create-card-icon"><HiPlus /></div>
                                <p>Create New Resume</p>
                            </div>

                            <div className="card create-card" onClick={() => setShowUploadModal(true)} style={{ borderColor: 'var(--primary)', borderStyle: 'dashed' }}>
                                <div className="create-card-icon" style={{ background: 'linear-gradient(135deg, #FF6B9D, #6C63FF)' }}>
                                    <HiUpload />
                                </div>
                                <p>Upload Existing Resume</p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>PDF • Auto-extract data</span>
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
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal glass" onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Resume</h2>
                        <div className="form-group">
                            <label className="form-label">Resume Title</label>
                            <input type="text" className="form-input" placeholder="e.g. Frontend Developer Resume" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreate}>Create</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="modal-overlay" onClick={() => { if (uploadState.step === 'idle' || uploadState.step === 'error') { setShowUploadModal(false); setUploadState({ step: 'idle', file: null }); } }}>
                    <div className="modal glass" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <HiDocumentText style={{ color: 'var(--primary)' }} /> Upload Existing Resume
                        </h2>

                        {uploadState.step === 'idle' || uploadState.step === 'error' ? (
                            <>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                                    Upload your PDF resume and we'll automatically extract your name, experience, education, skills, and more.
                                </p>

                                <div
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => fileRef.current?.click()}
                                    style={{
                                        border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-light)'}`,
                                        borderRadius: 'var(--radius-lg)',
                                        padding: '40px 20px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        transition: 'var(--transition)',
                                        background: dragActive ? 'rgba(108, 99, 255, 0.1)' : 'transparent',
                                        marginBottom: '16px',
                                    }}
                                >
                                    <input type="file" ref={fileRef} accept=".pdf" onChange={handleFileSelect} style={{ display: 'none' }} />
                                    <HiCloudUpload style={{ fontSize: '3rem', color: dragActive ? 'var(--primary)' : 'var(--text-muted)', marginBottom: '12px' }} />
                                    <p style={{ fontWeight: 600, marginBottom: '6px' }}>
                                        {dragActive ? 'Drop your PDF here!' : 'Drag & drop your resume PDF'}
                                    </p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        or click to browse • PDF files up to 5MB
                                    </p>
                                </div>

                                {uploadState.step === 'error' && (
                                    <p style={{ color: '#FF4757', fontSize: '0.85rem', textAlign: 'center', marginBottom: '12px' }}>
                                        Upload failed. Please try again with a different PDF.
                                    </p>
                                )}

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(108, 99, 255, 0.1)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    <span style={{ fontSize: '1.2rem' }}>✨</span>
                                    <span>We'll extract name, email, experience, education, skills, projects, and more automatically</span>
                                </div>

                                <div className="modal-actions" style={{ marginTop: '20px' }}>
                                    <button className="btn btn-secondary" onClick={() => { setShowUploadModal(false); setUploadState({ step: 'idle', file: null }); }}>Cancel</button>
                                </div>
                            </>
                        ) : (
                            <div style={{ padding: '20px 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                                    <HiDocumentText style={{ fontSize: '1.5rem', color: 'var(--primary)' }} />
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{uploadState.file?.name}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(uploadState.file?.size / 1024).toFixed(0)} KB</p>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {uploadSteps.map((step) => {
                                        const status = getStepStatus(step.key);
                                        return (
                                            <div key={step.key} style={{ display: 'flex', alignItems: 'center', gap: '14px', opacity: status === 'pending' ? 0.4 : 1, transition: 'all 0.3s' }}>
                                                <div style={{
                                                    width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
                                                    background: status === 'completed' ? 'rgba(0, 212, 170, 0.2)' : status === 'active' ? 'var(--gradient-primary)' : 'var(--bg-input)',
                                                    border: status === 'active' ? 'none' : '1px solid var(--border)',
                                                    animation: status === 'active' ? 'pulse 1.5s infinite' : 'none',
                                                }}>
                                                    {status === 'completed' ? '✅' : step.icon}
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{step.label}</p>
                                                    {status === 'active' && <p style={{ fontSize: '0.75rem', color: 'var(--primary-light)' }}>Processing...</p>}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default Dashboard;
