const ResumePreview = ({ resume, template = 'professional' }) => {
    const { personalInfo = {}, summary = '', experience = [], education = [], projects = [], skills = [], themeColor = '#4F46E5' } = resume || {};

    // Helper for styles
    const styles = {
        header: { color: themeColor },
        sectionTitle: { borderBottom: `2px solid ${themeColor}`, color: themeColor },
        sidebar: { backgroundColor: themeColor, color: '#fff' },
        minimalHeader: { borderBottom: `1px solid ${themeColor}` },
        name: { color: themeColor },
        dot: { backgroundColor: themeColor },
    };

    if (template === 'modern') {
        return (
            <div className="resume-modern">
                <div className="resume-sidebar" style={{ backgroundColor: themeColor }}>
                    {personalInfo.profilePicture && (
                        <div className="resume-profile-pic" style={{ backgroundColor: themeColor }}>
                            <img src={personalInfo.profilePicture} alt="Profile" />
                        </div>
                    )}
                    <div className="resume-name">{personalInfo.fullName || 'Your Name'}</div>
                    <div className="resume-job-title">{personalInfo.jobTitle || 'Job Title'}</div>

                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Contact</div>
                        {personalInfo.email && <div className="sidebar-info">📧 {personalInfo.email}</div>}
                        {personalInfo.phone && <div className="sidebar-info">📱 {personalInfo.phone}</div>}
                        {personalInfo.location && <div className="sidebar-info">📍 {personalInfo.location}</div>}
                        {personalInfo.linkedin && <div className="sidebar-info">🔗 {personalInfo.linkedin}</div>}
                        {personalInfo.portfolio && <div className="sidebar-info">🌐 {personalInfo.portfolio}</div>}
                    </div>

                    {skills.length > 0 && (
                        <div className="sidebar-section">
                            <div className="sidebar-section-title">Skills</div>
                            <div className="sidebar-skills">
                                {skills.map((s, i) => <span key={i} className="sidebar-skill">{s}</span>)}
                            </div>
                        </div>
                    )}
                </div>

                <div className="resume-main">
                    {summary && (
                        <div className="resume-section">
                            <div className="resume-section-title" style={{ color: themeColor, borderBottomColor: themeColor }}>Profile</div>
                            <div className="resume-summary">{summary}</div>
                        </div>
                    )}

                    {experience.length > 0 && experience.some(e => e.position || e.company) && (
                        <div className="resume-section">
                            <div className="resume-section-title" style={{ color: themeColor, borderBottomColor: themeColor }}>Experience</div>
                            {experience.filter(e => e.position || e.company).map((exp, i) => (
                                <div key={i} className="resume-entry">
                                    <div className="entry-header">
                                        <div>
                                            <div className="entry-title">{exp.position}</div>
                                            <div className="entry-subtitle" style={{ color: themeColor }}>{exp.company}</div>
                                        </div>
                                        <div className="entry-date">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</div>
                                    </div>
                                    {exp.description && <div className="entry-description">{exp.description}</div>}
                                </div>
                            ))}
                        </div>
                    )}

                    {education.length > 0 && education.some(e => e.institution || e.degree) && (
                        <div className="resume-section">
                            <div className="resume-section-title" style={{ color: themeColor, borderBottomColor: themeColor }}>Education</div>
                            {education.filter(e => e.institution || e.degree).map((edu, i) => (
                                <div key={i} className="resume-entry">
                                    <div className="entry-header">
                                        <div>
                                            <div className="entry-title">{edu.degree} {edu.field && `in ${edu.field}`}</div>
                                            <div className="entry-subtitle" style={{ color: themeColor }}>{edu.institution}</div>
                                        </div>
                                        <div className="entry-date">{edu.startDate} — {edu.endDate}</div>
                                    </div>
                                    {edu.description && <div className="entry-description">{edu.description}</div>}
                                </div>
                            ))}
                        </div>
                    )}

                    {projects.length > 0 && projects.some(p => p.name) && (
                        <div className="resume-section">
                            <div className="resume-section-title" style={{ color: themeColor, borderBottomColor: themeColor }}>Projects</div>
                            {projects.filter(p => p.name).map((proj, i) => (
                                <div key={i} className="resume-entry">
                                    <div className="entry-title">{proj.name}</div>
                                    {proj.technologies && <div className="entry-subtitle" style={{ color: themeColor }}>{proj.technologies}</div>}
                                    {proj.description && <div className="entry-description">{proj.description}</div>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (template === 'minimal') {
        return (
            <div className="resume-minimal">
                <div className="resume-header" style={{ borderBottomColor: themeColor }}>
                    <div className="minimal-top">
                        {personalInfo.profilePicture && (
                            <div className="resume-profile-pic-small" style={{ backgroundColor: themeColor }}>
                                <img src={personalInfo.profilePicture} alt="Profile" />
                            </div>
                        )}
                        <div>
                            <div className="resume-name" style={{ color: themeColor }}>{personalInfo.fullName || 'Your Name'}</div>
                            <div className="resume-job-title">{personalInfo.jobTitle || 'Job Title'}</div>
                        </div>
                    </div>

                    <div className="resume-contact">
                        {personalInfo.email && <span>{personalInfo.email}</span>}
                        {personalInfo.phone && <span>{personalInfo.phone}</span>}
                        {personalInfo.location && <span>{personalInfo.location}</span>}
                        {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
                        {personalInfo.portfolio && <span>{personalInfo.portfolio}</span>}
                    </div>
                </div>

                {summary && (
                    <div className="resume-section">
                        <div className="resume-section-title" style={{ color: themeColor }}>About</div>
                        <div className="resume-summary">{summary}</div>
                    </div>
                )}

                {experience.length > 0 && experience.some(e => e.position || e.company) && (
                    <div className="resume-section">
                        <div className="resume-section-title" style={{ color: themeColor }}>Experience</div>
                        {experience.filter(e => e.position || e.company).map((exp, i) => (
                            <div key={i} className="resume-entry">
                                <div className="entry-title">{exp.position}</div>
                                <div className="entry-subtitle">{exp.company}</div>
                                <div className="entry-date">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</div>
                                {exp.description && <div className="entry-description">{exp.description}</div>}
                            </div>
                        ))}
                    </div>
                )}

                {education.length > 0 && education.some(e => e.institution || e.degree) && (
                    <div className="resume-section">
                        <div className="resume-section-title" style={{ color: themeColor }}>Education</div>
                        {education.filter(e => e.institution || e.degree).map((edu, i) => (
                            <div key={i} className="resume-entry">
                                <div className="entry-title">{edu.degree} {edu.field && `in ${edu.field}`}</div>
                                <div className="entry-subtitle">{edu.institution}</div>
                                <div className="entry-date">{edu.startDate} — {edu.endDate}</div>
                                {edu.description && <div className="entry-description">{edu.description}</div>}
                            </div>
                        ))}
                    </div>
                )}

                {projects.length > 0 && projects.some(p => p.name) && (
                    <div className="resume-section">
                        <div className="resume-section-title" style={{ color: themeColor }}>Projects</div>
                        {projects.filter(p => p.name).map((proj, i) => (
                            <div key={i} className="resume-entry">
                                <div className="entry-title">{proj.name}</div>
                                {proj.technologies && <div className="entry-subtitle">{proj.technologies}</div>}
                                {proj.description && <div className="entry-description">{proj.description}</div>}
                            </div>
                        ))}
                    </div>
                )}

                {skills.length > 0 && (
                    <div className="resume-section">
                        <div className="resume-section-title" style={{ color: themeColor }}>Skills</div>
                        <div className="resume-skills">
                            {skills.map((s, i) => <span key={i} className="skill-item" style={{ borderColor: themeColor, color: themeColor }}>{s}</span>)}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Default: Professional
    return (
        <div className="resume-professional">
            <div className="resume-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {personalInfo.profilePicture && (
                        <div className="resume-profile-pic" style={{ backgroundColor: themeColor }}>
                            <img src={personalInfo.profilePicture} alt="Profile" />
                        </div>
                    )}
                    <div>
                        <div className="resume-name" style={{ color: themeColor }}>{personalInfo.fullName || 'Your Name'}</div>
                        <div className="resume-job-title">{personalInfo.jobTitle || 'Job Title'}</div>
                    </div>
                </div>

                <div className="resume-contact">
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.phone && <span>{personalInfo.phone}</span>}
                    {personalInfo.location && <span>{personalInfo.location}</span>}
                    {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
                    {personalInfo.portfolio && <span>{personalInfo.portfolio}</span>}
                </div>
            </div>

            {summary && (
                <div className="resume-section">
                    <div className="resume-section-title" style={{ borderBottomColor: themeColor, color: themeColor }}>Professional Summary</div>
                    <div className="resume-summary">{summary}</div>
                </div>
            )}

            {experience.length > 0 && experience.some(e => e.position || e.company) && (
                <div className="resume-section">
                    <div className="resume-section-title" style={{ borderBottomColor: themeColor, color: themeColor }}>Experience</div>
                    {experience.filter(e => e.position || e.company).map((exp, i) => (
                        <div key={i} className="resume-entry">
                            <div className="entry-header">
                                <div>
                                    <div className="entry-title">{exp.position}</div>
                                    <div className="entry-subtitle" style={{ color: themeColor }}>{exp.company}</div>
                                </div>
                                <div className="entry-date">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</div>
                            </div>
                            {exp.description && <div className="entry-description">{exp.description}</div>}
                        </div>
                    ))}
                </div>
            )}

            {education.length > 0 && education.some(e => e.institution || e.degree) && (
                <div className="resume-section">
                    <div className="resume-section-title" style={{ borderBottomColor: themeColor, color: themeColor }}>Education</div>
                    {education.filter(e => e.institution || e.degree).map((edu, i) => (
                        <div key={i} className="resume-entry">
                            <div className="entry-header">
                                <div>
                                    <div className="entry-title">{edu.degree} {edu.field && `in ${edu.field}`}</div>
                                    <div className="entry-subtitle" style={{ color: themeColor }}>{edu.institution}</div>
                                </div>
                                <div className="entry-date">{edu.startDate} — {edu.endDate}</div>
                            </div>
                            {edu.description && <div className="entry-description">{edu.description}</div>}
                        </div>
                    ))}
                </div>
            )}

            {projects.length > 0 && projects.some(p => p.name) && (
                <div className="resume-section">
                    <div className="resume-section-title" style={{ borderBottomColor: themeColor, color: themeColor }}>Projects</div>
                    {projects.filter(p => p.name).map((proj, i) => (
                        <div key={i} className="resume-entry">
                            <div className="entry-header">
                                <div className="entry-title">{proj.name}</div>
                            </div>
                            {proj.technologies && <div className="entry-subtitle" style={{ marginBottom: '4px', color: themeColor }}>Technologies: {proj.technologies}</div>}
                            {proj.description && <div className="entry-description">{proj.description}</div>}
                            {proj.link && <div style={{ fontSize: '10px', color: themeColor, marginTop: '2px' }}>{proj.link}</div>}
                        </div>
                    ))}
                </div>
            )}

            {skills.length > 0 && (
                <div className="resume-section">
                    <div className="resume-section-title" style={{ borderBottomColor: themeColor, color: themeColor }}>Skills</div>
                    <div className="resume-skills">
                        {skills.map((s, i) => <span key={i} className="skill-item">{s}</span>)}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResumePreview;
