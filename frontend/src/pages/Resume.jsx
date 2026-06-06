import React, { useState, useRef } from 'react';
import { ArrowLeft, Save, Download, Plus, Trash2, User, Mail, Phone, MapPin, Globe, Linkedin, Briefcase, GraduationCap, Award } from 'lucide-react';
import ResumeUpload from './ResumeUpload';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Resume = () => {
  const [view, setView] = useState('upload');
  const previewRef = useRef(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [resumeData, setResumeData] = useState({
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      summary: ''
    },
    experience: [],
    education: [],
    skills: []
  });

  const templates = [
    {
      id: 1,
      name: 'Classic Professional',
      thumbnail: '📄',
      colors: { primary: '#1a365d', secondary: '#2c5282', accent: '#4299e1', bg: '#ffffff', text: '#2d3748' },
      layout: 'single-column',
      font: 'serif'
    },
    {
      id: 2,
      name: 'Modern Minimalist',
      thumbnail: '✨',
      colors: { primary: '#2d3748', secondary: '#4a5568', accent: '#ed8936', bg: '#f7fafc', text: '#1a202c' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 3,
      name: 'Creative Bold',
      thumbnail: '🎨',
      colors: { primary: '#742a2a', secondary: '#c53030', accent: '#fc8181', bg: '#fffaf0', text: '#2d3748' },
      layout: 'asymmetric',
      font: 'decorative'
    },
    {
      id: 4,
      name: 'Tech Blue',
      thumbnail: '💻',
      colors: { primary: '#1e3a8a', secondary: '#3b82f6', accent: '#60a5fa', bg: '#eff6ff', text: '#1e293b' },
      layout: 'two-column',
      font: 'monospace'
    },
    {
      id: 5,
      name: 'Elegant Purple',
      thumbnail: '👔',
      colors: { primary: '#5b21b6', secondary: '#7c3aed', accent: '#a78bfa', bg: '#faf5ff', text: '#2d3748' },
      layout: 'single-column',
      font: 'serif'
    },
    {
      id: 6,
      name: 'Fresh Green',
      thumbnail: '🌿',
      colors: { primary: '#065f46', secondary: '#059669', accent: '#34d399', bg: '#ecfdf5', text: '#1f2937' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 7,
      name: 'Corporate Gray',
      thumbnail: '💼',
      colors: { primary: '#374151', secondary: '#6b7280', accent: '#9ca3af', bg: '#ffffff', text: '#111827' },
      layout: 'single-column',
      font: 'sans-serif'
    },
    {
      id: 8,
      name: 'Vibrant Orange',
      thumbnail: '🔥',
      colors: { primary: '#9a3412', secondary: '#ea580c', accent: '#fb923c', bg: '#fff7ed', text: '#292524' },
      layout: 'asymmetric',
      font: 'sans-serif'
    },
    {
      id: 9,
      name: 'Ocean Blue',
      thumbnail: '🌊',
      colors: { primary: '#164e63', secondary: '#0891b2', accent: '#22d3ee', bg: '#ecfeff', text: '#0f172a' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 10,
      name: 'Sunset Pink',
      thumbnail: '🌅',
      colors: { primary: '#831843', secondary: '#db2777', accent: '#f9a8d4', bg: '#fdf2f8', text: '#3f3f46' },
      layout: 'single-column',
      font: 'decorative'
    },
    {
      id: 11,
      name: 'Dark Mode Pro',
      thumbnail: '🌙',
      colors: { primary: '#f9fafb', secondary: '#e5e7eb', accent: '#60a5fa', bg: '#111827', text: '#f3f4f6' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 12,
      name: 'Royal Gold',
      thumbnail: '👑',
      colors: { primary: '#78350f', secondary: '#b45309', accent: '#fbbf24', bg: '#fffbeb', text: '#292524' },
      layout: 'asymmetric',
      font: 'serif'
    },
    {
      id: 13,
      name: 'Cool Teal',
      thumbnail: '❄️',
      colors: { primary: '#134e4a', secondary: '#14b8a6', accent: '#5eead4', bg: '#f0fdfa', text: '#1f2937' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 14,
      name: 'Warm Red',
      thumbnail: '❤️',
      colors: { primary: '#7f1d1d', secondary: '#dc2626', accent: '#f87171', bg: '#fef2f2', text: '#3f3f46' },
      layout: 'single-column',
      font: 'sans-serif'
    },
    {
      id: 15,
      name: 'Neutral Beige',
      thumbnail: '📋',
      colors: { primary: '#57534e', secondary: '#78716c', accent: '#a8a29e', bg: '#fafaf9', text: '#292524' },
      layout: 'two-column',
      font: 'serif'
    },
    {
      id: 16,
      name: 'Neon Cyber',
      thumbnail: '⚡',
      colors: { primary: '#7c3aed', secondary: '#6d28d9', accent: '#a78bfa', bg: '#1e1b4b', text: '#e0e7ff' },
      layout: 'asymmetric',
      font: 'monospace'
    },
    {
      id: 17,
      name: 'Forest Sage',
      thumbnail: '🌲',
      colors: { primary: '#365314', secondary: '#4d7c0f', accent: '#84cc16', bg: '#f7fee7', text: '#1c1917' },
      layout: 'two-column',
      font: 'serif'
    },
    {
      id: 18,
      name: 'Berry Pink',
      thumbnail: '🍇',
      colors: { primary: '#701a75', secondary: '#a21caf', accent: '#d946ef', bg: '#fdf4ff', text: '#3f3f46' },
      layout: 'single-column',
      font: 'decorative'
    },
    {
      id: 19,
      name: 'Slate Modern',
      thumbnail: '🗂️',
      colors: { primary: '#0f172a', secondary: '#334155', accent: '#64748b', bg: '#f8fafc', text: '#020617' },
      layout: 'two-column',
      font: 'sans-serif'
    },
    {
      id: 20,
      name: 'Sunshine Yellow',
      thumbnail: '☀️',
      colors: { primary: '#854d0e', secondary: '#ca8a04', accent: '#facc15', bg: '#fefce8', text: '#1c1917' },
      layout: 'asymmetric',
      font: 'decorative'
    }
  ];

  const handleUpload = (file) => {
    setUploadedFile(file);
    setView('templates');
  };

  const handleCreateNew = () => {
    setView('templates');
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setView('editor');
  };

  const handleBack = () => {
    if (view === 'editor') {
      setView('templates');
    } else if (view === 'templates') {
      setView('upload');
      setUploadedFile(null);
    }
  };

  const addExperience = () => {
    setResumeData({
      ...resumeData,
      experience: [...resumeData.experience, { 
        title: '', 
        company: '', 
        location: '',
        startDate: '', 
        endDate: '', 
        description: '' 
      }]
    });
  };

  const removeExperience = (index) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.filter((_, i) => i !== index)
    });
  };

  const updateExperience = (index, field, value) => {
    const newExp = [...resumeData.experience];
    newExp[index][field] = value;
    setResumeData({ ...resumeData, experience: newExp });
  };

  const addEducation = () => {
    setResumeData({
      ...resumeData,
      education: [...resumeData.education, { 
        degree: '', 
        institution: '', 
        location: '',
        year: '',
        gpa: '' 
      }]
    });
  };

  const removeEducation = (index) => {
    setResumeData({
      ...resumeData,
      education: resumeData.education.filter((_, i) => i !== index)
    });
  };

  const updateEducation = (index, field, value) => {
    const newEdu = [...resumeData.education];
    newEdu[index][field] = value;
    setResumeData({ ...resumeData, education: newEdu });
  };

  const addSkill = () => {
    const skill = prompt('Enter skill name:');
    if (skill && skill.trim()) {
      setResumeData({
        ...resumeData,
        skills: [...resumeData.skills, skill.trim()]
      });
    }
  };

  const removeSkill = (index) => {
    setResumeData({
      ...resumeData,
      skills: resumeData.skills.filter((_, i) => i !== index)
    });
  };

  const handleSave = () => {
    try {
      const resumeToSave = {
        ...resumeData,
        template: selectedTemplate,
        savedAt: new Date().toISOString()
      };

      // Save to localStorage
      localStorage.setItem('savedResume', JSON.stringify(resumeToSave));

      // Also download as JSON file
      const dataStr = JSON.stringify(resumeToSave, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

      const exportFileDefaultName = `resume_${resumeData.personalInfo.name || 'untitled'}_${new Date().toISOString().split('T')[0]}.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      alert('✅ Resume saved successfully! Downloaded as JSON file.');
    } catch (error) {
      console.error('Error saving resume:', error);
      alert('❌ Error saving resume. Please try again.');
    }
  };

  const handleExport = async () => {
    if (!previewRef.current) {
      alert('❌ Preview not ready. Please wait a moment and try again.');
      return;
    }

    try {
      // Show loading message
      alert('📄 Generating PDF... Please wait.');

      // Capture the preview as canvas
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: selectedTemplate.colors.bg,
        width: 850,
        height: previewRef.current.scrollHeight
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Calculate dimensions to fit A4
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);

      // Download PDF
      const fileName = `resume_${resumeData.personalInfo.name || 'untitled'}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      alert('✅ PDF exported successfully!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('❌ Error exporting PDF. Please try again.');
    }
  };

  const TemplatePreview = ({ template }) => {
    const previewStyle = {
      width: '100%',
      height: '400px',
      background: template.colors.bg,
      border: `3px solid ${template.colors.primary}`,
      borderRadius: '12px',
      position: 'relative',
      overflow: 'hidden'
    };

    return (
      <div style={previewStyle}>
        <div style={{
          background: `linear-gradient(135deg, ${template.colors.primary} 0%, ${template.colors.secondary} 100%)`,
          height: '70px',
          marginBottom: '15px',
          borderRadius: '8px'
        }}></div>
        
        {template.layout === 'two-column' ? (
          <div style={{display: 'flex', gap: '15px'}}>
            <div style={{width: '35%', background: template.colors.accent, opacity: 0.3, height: '280px', borderRadius: '6px'}}></div>
            <div style={{flex: 1}}>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', marginBottom: '10px', borderRadius: '6px'}}></div>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', marginBottom: '10px', borderRadius: '6px'}}></div>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', borderRadius: '6px'}}></div>
            </div>
          </div>
        ) : template.layout === 'asymmetric' ? (
          <div style={{display: 'flex', gap: '15px'}}>
            <div style={{width: '40%', background: template.colors.accent, opacity: 0.3, height: '250px', borderRadius: '6px'}}></div>
            <div style={{flex: 1}}>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '35px', marginBottom: '10px', borderRadius: '6px'}}></div>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '35px', marginBottom: '10px', borderRadius: '6px'}}></div>
              <div style={{background: template.colors.accent, opacity: 0.2, height: '35px', borderRadius: '6px'}}></div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{background: template.colors.accent, opacity: 0.3, height: '50px', marginBottom: '12px', borderRadius: '6px'}}></div>
            <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', marginBottom: '10px', borderRadius: '6px'}}></div>
            <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', marginBottom: '10px', borderRadius: '6px'}}></div>
            <div style={{background: template.colors.accent, opacity: 0.2, height: '40px', borderRadius: '6px'}}></div>
          </div>
        )}
      </div>
    );
  };

  const ResumePreviewEditor = () => {
    if (!selectedTemplate) return null;

    const colors = selectedTemplate.colors;
    const fontFamily = selectedTemplate.font === 'serif' ? 'Georgia, serif' : 
                       selectedTemplate.font === 'monospace' ? 'Courier New, monospace' : 
                       selectedTemplate.font === 'decorative' ? 'Trebuchet MS, sans-serif' : 
                       'Arial, sans-serif';

    const styles = {
      container: {
        maxWidth: '850px',
        margin: '0 auto',
        background: colors.bg,
        color: colors.text,
        fontFamily: fontFamily,
        lineHeight: '1.6',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      },
      header: {
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
        color: colors.bg === '#111827' || colors.bg === '#1e1b4b' ? colors.text : '#fff',
        padding: '40px',
        borderRadius: '8px',
        marginBottom: '30px',
        textAlign: 'center'
      },
      name: {
        fontSize: '36px',
        fontWeight: 'bold',
        marginBottom: '10px'
      },
      contact: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '15px',
        justifyContent: 'center',
        fontSize: '14px',
        marginTop: '15px'
      },
      contactItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '5px'
      },
      section: {
        marginBottom: '30px'
      },
      sectionTitle: {
        fontSize: '22px',
        fontWeight: 'bold',
        color: colors.primary,
        borderBottom: `3px solid ${colors.accent}`,
        paddingBottom: '8px',
        marginBottom: '15px'
      },
      summary: {
        fontSize: '15px',
        lineHeight: '1.8',
        color: colors.text,
        opacity: 0.9
      },
      item: {
        marginBottom: '20px'
      },
      itemTitle: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: colors.text
      },
      itemSubtitle: {
        fontSize: '16px',
        color: colors.secondary,
        marginBottom: '5px'
      },
      itemDate: {
        fontSize: '14px',
        color: colors.text,
        opacity: 0.7,
        marginBottom: '8px'
      },
      itemDescription: {
        fontSize: '14px',
        lineHeight: '1.6',
        color: colors.text,
        opacity: 0.85
      },
      skillsContainer: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px'
      },
      skill: {
        background: colors.accent,
        color: colors.primary,
        padding: '8px 16px',
        borderRadius: '20px',
        fontSize: '14px',
        fontWeight: '500'
      }
    };

    return (
      <div ref={previewRef} style={styles.container}>
        <div style={styles.header}>
          <div style={styles.name}>{resumeData.personalInfo.name || 'Your Name'}</div>
          <div style={styles.contact}>
            {resumeData.personalInfo.email && (
              <div style={styles.contactItem}>
                <Mail size={14} /> {resumeData.personalInfo.email}
              </div>
            )}
            {resumeData.personalInfo.phone && (
              <div style={styles.contactItem}>
                <Phone size={14} /> {resumeData.personalInfo.phone}
              </div>
            )}
            {resumeData.personalInfo.location && (
              <div style={styles.contactItem}>
                <MapPin size={14} /> {resumeData.personalInfo.location}
              </div>
            )}
            {resumeData.personalInfo.website && (
              <div style={styles.contactItem}>
                <Globe size={14} /> {resumeData.personalInfo.website}
              </div>
            )}
            {resumeData.personalInfo.linkedin && (
              <div style={styles.contactItem}>
                <Linkedin size={14} /> {resumeData.personalInfo.linkedin}
              </div>
            )}
          </div>
        </div>

        {resumeData.personalInfo.summary && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Professional Summary</div>
            <div style={styles.summary}>{resumeData.personalInfo.summary}</div>
          </div>
        )}

        {resumeData.experience.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Work Experience</div>
            {resumeData.experience.map((exp, index) => (
              <div key={index} style={styles.item}>
                <div style={styles.itemTitle}>{exp.title || 'Job Title'}</div>
                <div style={styles.itemSubtitle}>
                  {exp.company || 'Company Name'} {exp.location && `• ${exp.location}`}
                </div>
                <div style={styles.itemDate}>
                  {exp.startDate || 'Start Date'} - {exp.endDate || 'End Date'}
                </div>
                {exp.description && <div style={styles.itemDescription}>{exp.description}</div>}
              </div>
            ))}
          </div>
        )}

        {resumeData.education.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Education</div>
            {resumeData.education.map((edu, index) => (
              <div key={index} style={styles.item}>
                <div style={styles.itemTitle}>{edu.degree || 'Degree'}</div>
                <div style={styles.itemSubtitle}>
                  {edu.institution || 'Institution'} {edu.location && `• ${edu.location}`}
                </div>
                <div style={styles.itemDate}>
                  {edu.year || 'Year'} {edu.gpa && `• GPA: ${edu.gpa}`}
                </div>
              </div>
            ))}
          </div>
        )}

        {resumeData.skills.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Skills</div>
            <div style={styles.skillsContainer}>
              {resumeData.skills.map((skill, index) => (
                <div key={index} style={styles.skill}>{skill}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const editorStyles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    },
    backButton: {
      background: '#fff',
      border: 'none',
      borderRadius: '12px',
      padding: '12px 24px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '20px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      transition: 'all 0.3s'
    },
    editorGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '20px',
      maxWidth: '1600px',
      margin: '0 auto'
    },
    sidebar: {
      background: '#fff',
      borderRadius: '16px',
      padding: '25px',
      maxHeight: 'calc(100vh - 100px)',
      overflowY: 'auto',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    },
    preview: {
      background: '#fff',
      borderRadius: '16px',
      padding: '30px',
      maxHeight: 'calc(100vh - 100px)',
      overflowY: 'auto',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: 'bold',
      marginTop: '25px',
      marginBottom: '15px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      color: '#333'
    },
    input: {
      width: '100%',
      padding: '12px',
      marginBottom: '12px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '14px',
      boxSizing: 'border-box',
      transition: 'border-color 0.3s'
    },
    textarea: {
      width: '100%',
      padding: '12px',
      marginBottom: '12px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '14px',
      minHeight: '100px',
      fontFamily: 'inherit',
      boxSizing: 'border-box',
      resize: 'vertical',
      transition: 'border-color 0.3s'
    },
    addButton: {
      width: '100%',
      padding: '12px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '10px',
      transition: 'transform 0.2s'
    },
    itemCard: {
      background: '#f9fafb',
      padding: '15px',
      borderRadius: '10px',
      marginBottom: '15px',
      border: '2px solid #e5e7eb'
    },
    deleteButton: {
      background: '#ef4444',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      padding: '8px 16px',
      cursor: 'pointer',
      fontSize: '13px',
      marginTop: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      transition: 'background 0.2s'
    },
    actionButtons: {
      display: 'flex',
      gap: '12px',
      marginBottom: '25px'
    },
    saveButton: {
      flex: 1,
      padding: '12px',
      background: '#10b981',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'background 0.2s'
    },
    downloadButton: {
      flex: 1,
      padding: '12px',
      background: '#3b82f6',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'background 0.2s'
    },
    skillTag: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 14px',
      background: '#e0e7ff',
      borderRadius: '20px',
      margin: '5px',
      fontSize: '13px',
      color: '#4338ca'
    },
    skillRemove: {
      background: 'none',
      border: 'none',
      color: '#ef4444',
      cursor: 'pointer',
      fontSize: '16px',
      padding: '0',
      marginLeft: '4px',
      fontWeight: 'bold'
    }
  };

  if (view === 'upload') {
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px'}}>
        <ResumeUpload onUpload={handleUpload} onCreateNew={handleCreateNew} />
      </div>
    );
  }

  if (view === 'templates') {
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px'}}>
        <div style={{maxWidth: '1600px', margin: '0 auto'}}>
          <button
            onClick={handleBack}
            style={editorStyles.backButton}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <ArrowLeft size={20} /> Back to Upload
          </button>
          
          <div style={{textAlign: 'center', color: '#fff', marginBottom: '50px'}}>
            <h1 style={{fontSize: '48px', fontWeight: 'bold', marginBottom: '10px', textShadow: '2px 2px 4px rgba(0,0,0,0.2)'}}>
              Choose Your Template
            </h1>
            <p style={{fontSize: '20px', opacity: 0.9}}>
              {uploadedFile ? `Uploaded: ${uploadedFile.name}` : 'Select a design that matches your style'}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '30px'
          }}>
            {templates.map(template => (
              <div
                key={template.id}
                style={{
                  background: '#fff',
                  borderRadius: '16px',
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
                }}
                onClick={() => handleTemplateSelect(template)}
              >
                <div style={{fontSize: '52px', textAlign: 'center', marginBottom: '15px'}}>
                  {template.thumbnail}
                </div>
                <TemplatePreview template={template} />
                <h3 style={{fontSize: '22px', fontWeight: 'bold', marginTop: '20px', marginBottom: '8px', textAlign: 'center', color: '#1f2937'}}>
                  {template.name}
                </h3>
                <p style={{fontSize: '14px', color: '#6b7280', textAlign: 'center', marginBottom: '15px'}}>
                  {template.layout.replace(/-/g, ' ').toUpperCase()} • {template.font.toUpperCase()}
                </p>
                <button style={{
                  width: '100%',
                  padding: '14px',
                  background: `linear-gradient(135deg, ${template.colors.primary} 0%, ${template.colors.secondary} 100%)`,
                  color: template.colors.bg === '#111827' || template.colors.bg === '#1e1b4b' ? template.colors.text : '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  Use This Template
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'editor') {
    return (
      <div style={editorStyles.container}>
        <style>{`
          @media (min-width: 1200px) {
            .editor-grid-responsive {
              grid-template-columns: 420px 1fr !important;
            }
          }
          input:focus, textarea:focus {
            outline: none;
            border-color: #667eea;
          }
          button:hover {
            opacity: 0.9;
          }
        `}</style>
        
        <div style={editorStyles.editorGrid} className="editor-grid-responsive">
          <div>
            <button
              onClick={handleBack}
              style={editorStyles.backButton}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <ArrowLeft size={20} /> Change Template
            </button>

            <div style={editorStyles.sidebar}>
              <div style={editorStyles.actionButtons}>
                <button
                  style={editorStyles.saveButton}
                  onClick={handleSave}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#059669'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#10b981'}
                >
                  <Save size={16} /> Save
                </button>
                <button
                  style={editorStyles.downloadButton}
                  onClick={handleExport}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#2563eb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#3b82f6'}
                >
                  <Download size={16} /> Export
                </button>
              </div>

              <div style={editorStyles.sectionTitle}>
                <User size={20} /> Personal Information
              </div>
              <input
                style={editorStyles.input}
                placeholder="Full Name *"
                value={resumeData.personalInfo.name}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, name: e.target.value}
                })}
              />
              <input
                style={editorStyles.input}
                placeholder="Email *"
                type="email"
                value={resumeData.personalInfo.email}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, email: e.target.value}
                })}
              />
              <input
                style={editorStyles.input}
                placeholder="Phone"
                type="tel"
                value={resumeData.personalInfo.phone}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, phone: e.target.value}
                })}
              />
              <input
                style={editorStyles.input}
                placeholder="Location"
                value={resumeData.personalInfo.location}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, location: e.target.value}
                })}
              />
              <input
                style={editorStyles.input}
                placeholder="Website"
                value={resumeData.personalInfo.website}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, website: e.target.value}
                })}
              />
              <input
                style={editorStyles.input}
                placeholder="LinkedIn"
                value={resumeData.personalInfo.linkedin}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, linkedin: e.target.value}
                })}
              />
              <textarea
                style={editorStyles.textarea}
                placeholder="Professional Summary"
                value={resumeData.personalInfo.summary}
                onChange={(e) => setResumeData({
                  ...resumeData,
                  personalInfo: {...resumeData.personalInfo, summary: e.target.value}
                })}
              />

              <div style={editorStyles.sectionTitle}>
                <Briefcase size={20} /> Work Experience
              </div>
              {resumeData.experience.map((exp, index) => (
                <div key={index} style={editorStyles.itemCard}>
                  <input
                    style={editorStyles.input}
                    placeholder="Job Title"
                    value={exp.title}
                    onChange={(e) => updateExperience(index, 'title', e.target.value)}
                  />
                  <input
                    style={editorStyles.input}
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  />
                  <input
                    style={editorStyles.input}
                    placeholder="Location"
                    value={exp.location}
                    onChange={(e) => updateExperience(index, 'location', e.target.value)}
                  />
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px'}}>
                    <input
                      style={editorStyles.input}
                      placeholder="Start Date"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                    />
                    <input
                      style={editorStyles.input}
                      placeholder="End Date"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                    />
                  </div>
                  <textarea
                    style={editorStyles.textarea}
                    placeholder="Description"
                    value={exp.description}
                    onChange={(e) => updateExperience(index, 'description', e.target.value)}
                  />
                  <button
                    style={editorStyles.deleteButton}
                    onClick={() => removeExperience(index)}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              ))}
              <button
                style={editorStyles.addButton}
                onClick={addExperience}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Plus size={16} /> Add Experience
              </button>

              <div style={editorStyles.sectionTitle}>
                <GraduationCap size={20} /> Education
              </div>
              {resumeData.education.map((edu, index) => (
                <div key={index} style={editorStyles.itemCard}>
                  <input
                    style={editorStyles.input}
                    placeholder="Degree"
                    value={edu.degree}
                    onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  />
                  <input
                    style={editorStyles.input}
                    placeholder="Institution"
                    value={edu.institution}
                    onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                  />
                  <input
                    style={editorStyles.input}
                    placeholder="Location"
                    value={edu.location}
                    onChange={(e) => updateEducation(index, 'location', e.target.value)}
                  />
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px'}}>
                    <input
                      style={editorStyles.input}
                      placeholder="Year"
                      value={edu.year}
                      onChange={(e) => updateEducation(index, 'year', e.target.value)}
                    />
                    <input
                      style={editorStyles.input}
                      placeholder="GPA (Optional)"
                      value={edu.gpa}
                      onChange={(e) => updateEducation(index, 'gpa', e.target.value)}
                    />
                  </div>
                  <button
                    style={editorStyles.deleteButton}
                    onClick={() => removeEducation(index)}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              ))}
              <button
                style={editorStyles.addButton}
                onClick={addEducation}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Plus size={16} /> Add Education
              </button>

              <div style={editorStyles.sectionTitle}>
                <Award size={20} /> Skills
              </div>
              <div style={{marginBottom: '12px'}}>
                {resumeData.skills.map((skill, index) => (
                  <span key={index} style={editorStyles.skillTag}>
                    {skill}
                    <button
                      style={editorStyles.skillRemove}
                      onClick={() => removeSkill(index)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <button
                style={editorStyles.addButton}
                onClick={addSkill}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Plus size={16} /> Add Skill
              </button>
            </div>
          </div>

          <div style={editorStyles.preview}>
            <ResumePreviewEditor />
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Resume;
