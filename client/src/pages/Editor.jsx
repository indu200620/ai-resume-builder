import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import ResumePreview from '../components/templates/ResumePreview';
import { getResume, updateResume, generateShareLink, enhanceSummary, enhanceExperience, uploadImage } from '../services/api';
import { HiPlus, HiTrash, HiDownload, HiShare, HiArrowLeft, HiLockClosed, HiGlobe, HiCamera, HiSparkles, HiColorSwatch, HiTemplate } from 'react-icons/hi';
import toast from 'react-hot-toast';

const tabs = ['Personal', 'Summary', 'Experience', 'Education', 'Projects', 'Skills'];

const Editor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const previewRef = useRef(null);
    const [activeTab, setActiveTab] = useState('Personal');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [aiLoading, setAiLoading] = useState({});
    const [uploadingImg, setUploadingImg] = useState(false);
    const [removeBg, setRemoveBg] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [shareSettings, setShareSettings] = useState({ isPublic: true, pin: '', shareUrl: '' });
    const [skillInput, setSkillInput] = useState('');
    const [resume, setResume] = useState({
        title: '', template: 'professional', themeColor: '#4F46E5',
        personalInfo: { fullName: '', email: '', phone: '', location: '', linkedin: '', portfolio: '', jobTitle: '', profilePicture: '' },
        summary: '', experience: [], education: [], projects: [], skills: [],
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await getResume(id);
                setResume(data);
                // Initialize share settings if available
                if (data.shareId) {
                    setShareSettings(prev => ({
                        ...prev,
                        isPublic: data.isPublic,
                        shareUrl: `${window.location.origin}/resume/${data.shareId}`,
                        pin: data.sharePin || ''
                    }));
                }
            } catch (err) {
                toast.error('Failed to load resume');
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    // Debounced auto-save
    const saveTimeout = useRef(null);
    const autoSave = useCallback((updatedResume) => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(async () => {
            setSaving(true);
            try {
                await updateResume(id, updatedResume);
            } catch (err) {
                console.error('Auto-save failed');
            } finally {
                setSaving(false);
            }
        }, 1000);
    }, [id]);

    const updateField = (field, value) => {
        const updated = { ...resume, [field]: value };
        setResume(updated);
        autoSave(updated);
    };

    const updatePersonalInfo = (field, value) => {
        const updated = { ...resume, personalInfo: { ...resume.personalInfo, [field]: value } };
        setResume(updated);
        autoSave(updated);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingImg(true);
        const formData = new FormData();
        formData.append('image', file);
        formData.append('removeBg', removeBg);

        try {
            const { data } = await uploadImage(formData);
            updatePersonalInfo('profilePicture', data.url);
            toast.success('Profile picture uploaded!');
        } catch (err) {
            toast.error('Image upload failed');
        } finally {
            setUploadingImg(false);
        }
    };

    const addArrayItem = (field, item) => {
        const updated = { ...resume, [field]: [...resume[field], item] };
        setResume(updated);
        autoSave(updated);
    };

    const removeArrayItem = (field, index) => {
        const updated = { ...resume, [field]: resume[field].filter((_, i) => i !== index) };
        setResume(updated);
        autoSave(updated);
    };

    const updateArrayItem = (field, index, subField, value) => {
        const newArray = [...resume[field]];
        newArray[index] = { ...newArray[index], [subField]: value };
        const updated = { ...resume, [field]: newArray };
        setResume(updated);
        autoSave(updated);
    };

    const addSkill = () => {
        if (!skillInput.trim()) return;
        const updated = { ...resume, skills: [...resume.skills, skillInput.trim()] };
        setResume(updated);
        setSkillInput('');
        autoSave(updated);
    };

    const removeSkill = (index) => {
        const updated = { ...resume, skills: resume.skills.filter((_, i) => i !== index) };
        setResume(updated);
        autoSave(updated);
    };

    const handleAIEnhanceSummary = async () => {
        if (!resume.summary) return toast.error('Please write something first');
        setAiLoading(prev => ({ ...prev, summary: true }));
        try {
            const { data } = await enhanceSummary({ summary: resume.summary, jobTitle: resume.personalInfo?.jobTitle });
            updateField('summary', data.enhanced);
            toast.success('Summary enhanced!');
        } catch (err) {
            toast.error('AI enhancement failed');
        } finally {
            setAiLoading(prev => ({ ...prev, summary: false }));
        }
    };

    const handleAIEnhanceExp = async (index) => {
        const exp = resume.experience[index];
        if (!exp.description && !exp.position) return toast.error('Please add some details first');

        setAiLoading(prev => ({ ...prev, [`exp_${index}`]: true }));
        try {
            const { data } = await enhanceExperience({
                position: exp.position,
                company: exp.company,
                description: exp.description
            });
            updateArrayItem('experience', index, 'description', data.enhanced);
            toast.success('Experience enhanced!');
        } catch (err) {
            toast.error('AI enhancement failed');
        } finally {
            setAiLoading(prev => ({ ...prev, [`exp_${index}`]: false }));
        }
    };

    const handleGenerateShare = async () => {
        try {
            const { data } = await generateShareLink(id, {
                isPublic: shareSettings.isPublic,
                pin: shareSettings.isPublic ? null : shareSettings.pin
            });

            const link = `${window.location.origin}/resume/${data.shareId}`;
            setShareSettings(prev => ({ ...prev, shareUrl: link }));

            await navigator.clipboard.writeText(link);
            toast.success('Link copied to clipboard!');
        } catch (err) {
            toast.error('Failed to generate link');
        }
    };

    const handleDownload = () => {
        window.print();
    };

    if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

    return (
        <>
            <Navbar />
            <div className="editor-container">
                <div className="editor-sidebar">
                    <div className="editor-tabs">
                        <button className="back-btn" onClick={() => navigate('/dashboard')}>
                            <HiArrowLeft /> Back
                        </button>
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                className={`editor-tab ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="editor-main">
                    <div className="editor-header-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '0 20px' }}>
                        <div>
                            <h2 style={{ margin: 0 }}>{resume.title || 'Untitled Resume'}</h2>
                            {saving && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Saving...</span>}
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn btn-secondary" onClick={() => setShowShareModal(true)}>
                                <HiShare /> Share
                            </button>
                            <button className="btn btn-primary" onClick={handleDownload}>
                                <HiDownload /> Download PDF
                            </button>
                        </div>
                    </div>

                    {/* Template & Theme Toolbar */}
                    <div className="editor-toolbar">
                        <div className="editor-toolbar-left">
                            <HiTemplate style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
                            <select
                                className="template-select"
                                value={resume.template}
                                onChange={(e) => updateField('template', e.target.value)}
                            >
                                <option value="professional">Professional</option>
                                <option value="modern">Modern</option>
                                <option value="minimal">Minimal</option>
                            </select>
                        </div>
                        <div className="editor-toolbar-right">
                            <HiColorSwatch style={{ color: 'var(--text-muted)', fontSize: '1rem' }} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Theme</span>
                            {['#4F46E5', '#6C63FF', '#059669', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#E11D48'].map((color) => (
                                <button
                                    key={color}
                                    onClick={() => updateField('themeColor', color)}
                                    title={color}
                                    style={{
                                        width: '22px', height: '22px', borderRadius: '50%', border: resume.themeColor === color ? '2.5px solid #fff' : '2px solid transparent',
                                        background: color, cursor: 'pointer', boxShadow: resume.themeColor === color ? `0 0 0 2px ${color}` : 'none',
                                        transition: 'all 0.2s', flexShrink: 0,
                                    }}
                                />
                            ))}
                            <input
                                type="color"
                                value={resume.themeColor}
                                onChange={(e) => updateField('themeColor', e.target.value)}
                                title="Custom color"
                                style={{ width: '24px', height: '24px', border: 'none', cursor: 'pointer', borderRadius: '4px', padding: 0, background: 'transparent' }}
                            />
                        </div>
                    </div>

                    <div className="editor-content-wrapper" style={{ display: 'flex', gap: '30px', height: 'calc(100vh - 200px)' }}>
                        <div className="editor-form" style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>

                            {/* Personal Info */}
                            {activeTab === 'Personal' && (
                                <div className="editor-section">
                                    <div className="editor-section-header"><h3>Personal Information</h3></div>

                                    {/* Profile Picture Upload */}
                                    <div className="profile-upload-section">
                                        <div className="profile-preview">
                                            {resume.personalInfo.profilePicture ? (
                                                <img src={resume.personalInfo.profilePicture} alt="Profile" />
                                            ) : (
                                                <span className="placeholder-icon">👤</span>
                                            )}
                                        </div>
                                        <div className="profile-upload-controls">
                                            <div className="profile-upload-actions">
                                                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                    <HiCamera /> {uploadingImg ? 'Uploading...' : 'Upload Photo'}
                                                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploadingImg} />
                                                </label>
                                                {resume.personalInfo.profilePicture && (
                                                    <button className="btn-icon" onClick={() => updatePersonalInfo('profilePicture', '')} style={{ color: '#FF4757' }}><HiTrash /></button>
                                                )}
                                            </div>
                                            <div className="form-group" style={{ marginBottom: '8px' }}>
                                                <input
                                                    className="form-input"
                                                    placeholder="Or paste image URL..."
                                                    value={resume.personalInfo.profilePicture}
                                                    onChange={(e) => updatePersonalInfo('profilePicture', e.target.value)}
                                                    style={{ fontSize: '0.82rem', padding: '8px 12px' }}
                                                />
                                            </div>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><HiSparkles style={{ color: 'var(--primary)' }} /> AI Remove Background</span>
                                            </label>
                                            <p className="profile-upload-hint">JPG, PNG or WebP. Max 5MB.</p>
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Full Name</label>
                                            <input className="form-input" placeholder="John Doe" value={resume.personalInfo.fullName} onChange={(e) => updatePersonalInfo('fullName', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Job Title</label>
                                            <input className="form-input" placeholder="Software Engineer" value={resume.personalInfo.jobTitle} onChange={(e) => updatePersonalInfo('jobTitle', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Email</label>
                                            <input className="form-input" placeholder="john@example.com" value={resume.personalInfo.email} onChange={(e) => updatePersonalInfo('email', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <input className="form-input" placeholder="+1 234 567 890" value={resume.personalInfo.phone} onChange={(e) => updatePersonalInfo('phone', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Location</label>
                                            <input className="form-input" placeholder="New York, NY" value={resume.personalInfo.location} onChange={(e) => updatePersonalInfo('location', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">LinkedIn</label>
                                            <input className="form-input" placeholder="linkedin.com/in/johndoe" value={resume.personalInfo.linkedin} onChange={(e) => updatePersonalInfo('linkedin', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Portfolio / Website</label>
                                        <input className="form-input" placeholder="https://johndoe.dev" value={resume.personalInfo.portfolio} onChange={(e) => updatePersonalInfo('portfolio', e.target.value)} />
                                    </div>
                                </div>
                            )
                            }

                            {/* Summary */}
                            {activeTab === 'Summary' && (
                                <div className="editor-section">
                                    <div className="editor-section-header">
                                        <h3>Professional Summary</h3>
                                        <button className={`ai-btn ${aiLoading.summary ? 'loading' : ''}`} onClick={handleAIEnhanceSummary} disabled={aiLoading.summary}>
                                            <span className="sparkle">✨</span> {aiLoading.summary ? 'Enhancing...' : 'AI Enhance'}
                                        </button>
                                    </div>
                                    <div className="form-group">
                                        <textarea className="form-input" rows={6} placeholder="Write a brief professional summary highlighting your key qualifications, experience, and career goals..." value={resume.summary} onChange={(e) => updateField('summary', e.target.value)} />
                                    </div>
                                </div>
                            )
                            }

                            {/* Experience */}
                            {activeTab === 'Experience' && (
                                <div className="editor-section">
                                    <div className="editor-section-header">
                                        <h3>Work Experience</h3>
                                        <button className="btn btn-secondary btn-sm" onClick={() => addArrayItem('experience', { company: '', position: '', startDate: '', endDate: '', current: false, description: '' })}><HiPlus /> Add</button>
                                    </div>
                                    {resume.experience.map((exp, i) => (
                                        <div key={i} className="editor-item">
                                            <div className="editor-item-header">
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Experience #{i + 1}</span>
                                                <div className="editor-item-actions">
                                                    <button className={`ai-btn ${aiLoading[`exp_${i}`] ? 'loading' : ''}`} onClick={() => handleAIEnhanceExp(i)} disabled={aiLoading[`exp_${i}`]}>
                                                        <span className="sparkle">✨</span> {aiLoading[`exp_${i}`] ? 'Enhancing...' : 'AI Enhance'}
                                                    </button>
                                                    <button className="btn-icon" onClick={() => removeArrayItem('experience', i)} style={{ color: '#FF4757' }}><HiTrash /></button>
                                                </div>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label className="form-label">Position</label>
                                                    <input className="form-input" placeholder="Software Engineer" value={exp.position} onChange={(e) => updateArrayItem('experience', i, 'position', e.target.value)} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Company</label>
                                                    <input className="form-input" placeholder="Google" value={exp.company} onChange={(e) => updateArrayItem('experience', i, 'company', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label className="form-label">Start Date</label>
                                                    <input className="form-input" placeholder="Jan 2022" value={exp.startDate} onChange={(e) => updateArrayItem('experience', i, 'startDate', e.target.value)} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">End Date</label>
                                                    <input className="form-input" placeholder="Present" value={exp.endDate} onChange={(e) => updateArrayItem('experience', i, 'endDate', e.target.value)} disabled={exp.current} />
                                                </div>
                                            </div>
                                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                    <input type="checkbox" checked={exp.current} onChange={(e) => updateArrayItem('experience', i, 'current', e.target.checked)} /> Currently working here
                                                </label>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Description</label>
                                                <textarea className="form-input" rows={4} placeholder="Describe your responsibilities and achievements..." value={exp.description} onChange={(e) => updateArrayItem('experience', i, 'description', e.target.value)} />
                                            </div>
                                        </div>
                                    ))}
                                    {resume.experience.length === 0 && (
                                        <div className="empty-state">
                                            <div className="empty-state-icon">💼</div>
                                            <h3>No experience added</h3>
                                            <p>Click "Add" to add your work experience</p>
                                        </div>
                                    )}
                                </div>
                            )
                            }

                            {/* Education */}
                            {activeTab === 'Education' && (
                                <div className="editor-section">
                                    <div className="editor-section-header">
                                        <h3>Education</h3>
                                        <button className="btn btn-secondary btn-sm" onClick={() => addArrayItem('education', { institution: '', degree: '', field: '', startDate: '', endDate: '', description: '' })}><HiPlus /> Add</button>
                                    </div>
                                    {resume.education.map((edu, i) => (
                                        <div key={i} className="editor-item">
                                            <div className="editor-item-header">
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Education #{i + 1}</span>
                                                <button className="btn-icon" onClick={() => removeArrayItem('education', i)} style={{ color: '#FF4757' }}><HiTrash /></button>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label className="form-label">Institution</label>
                                                    <input className="form-input" placeholder="MIT" value={edu.institution} onChange={(e) => updateArrayItem('education', i, 'institution', e.target.value)} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Degree</label>
                                                    <input className="form-input" placeholder="Bachelor's" value={edu.degree} onChange={(e) => updateArrayItem('education', i, 'degree', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Field of Study</label>
                                                <input className="form-input" placeholder="Computer Science" value={edu.field} onChange={(e) => updateArrayItem('education', i, 'field', e.target.value)} />
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label className="form-label">Start Date</label>
                                                    <input className="form-input" placeholder="Sep 2018" value={edu.startDate} onChange={(e) => updateArrayItem('education', i, 'startDate', e.target.value)} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">End Date</label>
                                                    <input className="form-input" placeholder="May 2022" value={edu.endDate} onChange={(e) => updateArrayItem('education', i, 'endDate', e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {resume.education.length === 0 && (
                                        <div className="empty-state">
                                            <div className="empty-state-icon">🎓</div>
                                            <h3>No education added</h3>
                                            <p>Click "Add" to add your education</p>
                                        </div>
                                    )}
                                </div>
                            )
                            }

                            {/* Projects */}
                            {activeTab === 'Projects' && (
                                <div className="editor-section">
                                    <div className="editor-section-header">
                                        <h3>Projects</h3>
                                        <button className="btn btn-secondary btn-sm" onClick={() => addArrayItem('projects', { name: '', description: '', technologies: '', link: '' })}><HiPlus /> Add</button>
                                    </div>
                                    {resume.projects.map((proj, i) => (
                                        <div key={i} className="editor-item">
                                            <div className="editor-item-header">
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Project #{i + 1}</span>
                                                <button className="btn-icon" onClick={() => removeArrayItem('projects', i)} style={{ color: '#FF4757' }}><HiTrash /></button>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label className="form-label">Project Name</label>
                                                    <input className="form-input" placeholder="E-Commerce App" value={proj.name} onChange={(e) => updateArrayItem('projects', i, 'name', e.target.value)} />
                                                </div>
                                                <div className="form-group">
                                                    <label className="form-label">Technologies</label>
                                                    <input className="form-input" placeholder="React, Node.js, MongoDB" value={proj.technologies} onChange={(e) => updateArrayItem('projects', i, 'technologies', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Link</label>
                                                <input className="form-input" placeholder="https://github.com/..." value={proj.link} onChange={(e) => updateArrayItem('projects', i, 'link', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Description</label>
                                                <textarea className="form-input" rows={3} placeholder="Describe the project..." value={proj.description} onChange={(e) => updateArrayItem('projects', i, 'description', e.target.value)} />
                                            </div>
                                        </div>
                                    ))}
                                    {resume.projects.length === 0 && (
                                        <div className="empty-state">
                                            <div className="empty-state-icon">🚀</div>
                                            <h3>No projects added</h3>
                                            <p>Click "Add" to showcase your projects</p>
                                        </div>
                                    )}
                                </div>
                            )
                            }

                            {/* Skills */}
                            {activeTab === 'Skills' && (
                                <div className="editor-section">
                                    <div className="editor-section-header"><h3>Skills</h3></div>
                                    <div className="skills-container">
                                        {resume.skills.map((skill, i) => (
                                            <span key={i} className="skill-tag">
                                                {skill}
                                                <button onClick={() => removeSkill(i)}>×</button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="skill-input-row">
                                        <input className="form-input" placeholder="Type a skill and press Enter..." value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                                        <button className="btn btn-primary btn-sm" onClick={addSkill}>Add</button>
                                    </div>
                                </div>
                            )
                            }
                        </div>

                        {/* Preview Side */}
                        <div className="editor-preview" ref={previewRef}>
                            <ResumePreview resume={resume} template={resume.template} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Share Modal with Public/Private PIN */}
            {showShareModal && (
                <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
                    <div className="modal glass" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <HiShare style={{ color: 'var(--primary)' }} /> Share Resume
                        </h2>

                        {/* Public / Private Toggle */}
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                            <button
                                onClick={() => setShareSettings(prev => ({ ...prev, isPublic: true, pin: '' }))}
                                style={{
                                    flex: 1, padding: '14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                                    border: `2px solid ${shareSettings.isPublic ? 'var(--primary)' : 'var(--border)'}`,
                                    background: shareSettings.isPublic ? 'rgba(108, 99, 255, 0.15)' : 'var(--bg-input)',
                                    color: 'var(--text-primary)', transition: 'var(--transition)',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                                }}
                            >
                                <HiGlobe style={{ fontSize: '1.5rem', color: shareSettings.isPublic ? 'var(--primary)' : 'var(--text-muted)' }} />
                                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Public</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Anyone with the link</span>
                            </button>

                            <button
                                onClick={() => setShareSettings(prev => ({ ...prev, isPublic: false }))}
                                style={{
                                    flex: 1, padding: '14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                                    border: `2px solid ${!shareSettings.isPublic ? '#FF6B9D' : 'var(--border)'}`,
                                    background: !shareSettings.isPublic ? 'rgba(255, 107, 157, 0.15)' : 'var(--bg-input)',
                                    color: 'var(--text-primary)', transition: 'var(--transition)',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                                }}
                            >
                                <HiLockClosed style={{ fontSize: '1.5rem', color: !shareSettings.isPublic ? '#FF6B9D' : 'var(--text-muted)' }} />
                                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Private</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Requires PIN to view</span>
                            </button>
                        </div>

                        {/* PIN Input (only for private) */}
                        {!shareSettings.isPublic && (
                            <div className="form-group" style={{ marginBottom: '20px' }}>
                                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <HiLockClosed style={{ color: '#FF6B9D' }} /> Set Access PIN
                                </label>
                                <input
                                    className="form-input"
                                    type="text"
                                    maxLength={6}
                                    placeholder="Enter 4-6 digit PIN"
                                    value={shareSettings.pin}
                                    onChange={(e) => setShareSettings(prev => ({ ...prev, pin: e.target.value.replace(/[^0-9]/g, '') }))}
                                    style={{ letterSpacing: '0.3em', fontSize: '1.2rem', textAlign: 'center', fontWeight: 700 }}
                                />
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                                    Viewers must enter this PIN to access your resume
                                </p>
                            </div>
                        )}

                        {/* Generated URL */}
                        {shareSettings.shareUrl && (
                            <div style={{ padding: '12px 16px', background: 'rgba(0, 212, 170, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(0, 212, 170, 0.3)', marginBottom: '16px' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Share Link (copied to clipboard):</p>
                                <p style={{ fontSize: '0.85rem', fontFamily: 'monospace', wordBreak: 'break-all', color: '#00D4AA' }}>{shareSettings.shareUrl}</p>
                                {!shareSettings.isPublic && shareSettings.pin && (
                                    <p style={{ fontSize: '0.8rem', color: '#FF6B9D', marginTop: '8px' }}>🔒 PIN: {shareSettings.pin}</p>
                                )}
                            </div>
                        )}

                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowShareModal(false)}>Cancel</button>
                            <button
                                className="btn btn-primary"
                                onClick={handleGenerateShare}
                                disabled={!shareSettings.isPublic && shareSettings.pin.length < 4}
                            >
                                {shareSettings.shareUrl ? 'Update & Copy Link' : 'Generate Link'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Editor;
