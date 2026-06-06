import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, X, Sparkles, Eye } from 'lucide-react';

const ResumeUpload = ({ onUpload, onCreateNew }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadHover, setUploadHover] = useState(false);
  const [createHover, setCreateHover] = useState(false);
  const [removeHover, setRemoveHover] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const simulateUpload = (file) => {
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadedFile(file);
          if (onUpload) {
            onUpload(file);
          }
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleFile = (file) => {
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a PDF, DOC, or DOCX file');
      return;
    }
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File size must be less than 5MB');
      return;
    }
    setError('');
    simulateUpload(file);
  };

  const handleRemove = () => {
    setUploadedFile(null);
    setUploadProgress(0);
    setError('');
    const fileInput = document.getElementById('resume-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const styles = {
    container: {
      maxWidth: '896px',
      margin: '0 auto',
      padding: '24px'
    },
    header: {
      textAlign: 'center',
      marginBottom: '32px'
    },
    title: {
      fontSize: '30px',
      fontWeight: 'bold',
      background: 'linear-gradient(to right, #2563eb, #9333ea)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      marginBottom: '8px'
    },
    subtitle: {
      color: '#4b5563',
      fontSize: '16px'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '24px',
    },
    uploadBox: {
      position: 'relative',
      border: '2px dashed #d1d5db',
      borderRadius: '16px',
      padding: '32px',
      textAlign: 'center',
      transition: 'all 0.3s',
      backgroundColor: '#fff',
      overflow: 'hidden',
      cursor: 'pointer'
    },
    uploadIcon: {
      margin: '0 auto 16px',
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      background: 'linear-gradient(to bottom right, #dbeafe, #e9d5ff)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'transform 0.3s'
    },
    uploadTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '8px',
      color: '#1f2937'
    },
    uploadText: {
      color: '#4b5563',
      marginBottom: '16px',
      fontSize: '14px'
    },
    button: {
      display: 'inline-block',
      padding: '12px 24px',
      background: 'linear-gradient(to right, #2563eb, #9333ea)',
      color: '#fff',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontWeight: '500',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      border: 'none',
      fontSize: '14px'
    },
    fileInfo: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '16px'
    },
    successBox: {
      backgroundColor: '#fff',
      border: '2px solid #bbf7d0',
      borderRadius: '16px',
      padding: '32px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      position: 'relative',
      overflow: 'hidden'
    },
    fileInfoContainer: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '24px'
    },
    fileDetails: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '16px',
      flex: 1
    },
    fileIcon: {
      background: 'linear-gradient(to bottom right, #d1fae5, #a7f3d0)',
      padding: '16px',
      borderRadius: '16px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    },
    fileName: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px'
    },
    fileNameText: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#1f2937',
      margin: 0
    },
    fileSize: {
      fontSize: '14px',
      color: '#4b5563',
      margin: 0
    },
    removeButton: {
      padding: '8px',
      border: 'none',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s'
    },
    actionButtons: {
      paddingTop: '24px',
      borderTop: '1px solid #e5e7eb',
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap'
    },
    actionButton: {
      flex: 1,
      minWidth: '150px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: '12px 16px',
      color: '#fff',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontWeight: '500',
      border: 'none',
      fontSize: '14px'
    },
    uploadingBox: {
      textAlign: 'center',
      background: '#fff',
      padding: '40px',
      borderRadius: '16px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
    },
    progressContainer: {
      maxWidth: '400px',
      margin: '0 auto'
    },
    progressBar: {
      background: '#e5e7eb',
      height: '12px',
      borderRadius: '20px',
      overflow: 'hidden',
      marginBottom: '8px'
    },
    progressFill: {
      background: 'linear-gradient(to right, #2563eb, #9333ea)',
      height: '12px',
      transition: 'width 0.3s'
    },
    progressText: {
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#2563eb',
      marginTop: '8px',
      display: 'block'
    },
    errorBox: {
      marginTop: '24px',
      padding: '16px',
      backgroundColor: '#fef2f2',
      border: '2px solid #fecaca',
      borderRadius: '12px',
      color: '#b91c1c',
      fontWeight: '500',
      textAlign: 'center'
    }
  };

  // Uploading State
  if (isUploading) {
    return (
      <div style={styles.container}>
        <div style={styles.uploadingBox}>
          <div style={{...styles.uploadIcon, margin: '0 auto 24px'}}>
            <Upload color="#2563eb" size={40} />
          </div>
          <h3 style={{...styles.uploadTitle, marginBottom: '8px'}}>Uploading Resume...</h3>
          <p style={{...styles.uploadText, marginBottom: '20px'}}>Please wait while we process your file</p>
          <div style={styles.progressContainer}>
            <div style={styles.progressBar}>
              <div style={{...styles.progressFill, width: `${uploadProgress}%`}}></div>
            </div>
            <span style={styles.progressText}>{uploadProgress}%</span>
          </div>
        </div>
      </div>
    );
  }

  // Success State - File Uploaded
  if (uploadedFile) {
    return (
      <div style={styles.container}>
        <div style={styles.successBox}>
          <div style={styles.fileInfoContainer}>
            <div style={styles.fileDetails}>
              <div style={styles.fileIcon}>
                <FileText color="#16a34a" size={32} />
              </div>
              <div style={{flex: 1}}>
                <div style={styles.fileName}>
                  <h4 style={styles.fileNameText}>{uploadedFile.name}</h4>
                  <CheckCircle color="#16a34a" size={24} />
                </div>
                <p style={styles.fileSize}>
                  {formatFileSize(uploadedFile.size)} • Uploaded successfully
                </p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              style={{
                ...styles.removeButton,
                color: removeHover ? '#dc2626' : '#9ca3af',
                backgroundColor: removeHover ? '#fef2f2' : 'transparent'
              }}
              onMouseEnter={() => setRemoveHover(true)}
              onMouseLeave={() => setRemoveHover(false)}
              title="Remove file"
            >
              <X size={24} />
            </button>
          </div>
          <div style={styles.actionButtons}>
            <button
              style={{
                ...styles.actionButton,
                background: 'linear-gradient(to right, #2563eb, #9333ea)'
              }}
              onClick={() => onCreateNew && onCreateNew()}
            >
              <Eye size={18} />
              <span>Edit & Customize</span>
            </button>
            <button
              style={{
                ...styles.actionButton,
                background: 'linear-gradient(to right, #9333ea, #ec4899)'
              }}
              onClick={() => onCreateNew && onCreateNew()}
            >
              <Sparkles size={18} />
              <span>Choose Template</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default State - Upload Interface
  return (
    <div style={styles.container}>
      <style>{`
        @media (min-width: 768px) {
          .grid-md {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
      
      <div style={styles.header}>
        <h2 style={styles.title}>Resume Upload</h2>
        <p style={styles.subtitle}>Upload your existing resume or create a new one</p>
      </div>

      <div style={styles.grid} className="grid-md">
        {/* Upload Section */}
        <div
          style={{
            ...styles.uploadBox,
            borderColor: dragActive ? '#3b82f6' : '#d1d5db',
            backgroundColor: dragActive ? '#eff6ff' : '#fff',
            transform: dragActive ? 'scale(1.05)' : 'scale(1)',
            boxShadow: dragActive ? '0 20px 25px -5px rgba(0, 0, 0, 0.1)' : 'none'
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onMouseEnter={() => setUploadHover(true)}
          onMouseLeave={() => setUploadHover(false)}
        >
          <div style={{
            ...styles.uploadIcon,
            transform: dragActive ? 'scale(1.1) rotate(12deg)' : uploadHover ? 'scale(1.05)' : 'scale(1)'
          }}>
            <Upload color={dragActive ? '#2563eb' : '#9ca3af'} size={40} />
          </div>
          <h3 style={styles.uploadTitle}>Upload Resume</h3>
          <p style={styles.uploadText}>Drag and drop your file here</p>
          <input
            type="file"
            id="resume-upload"
            style={{display: 'none'}}
            accept=".pdf,.doc,.docx"
            onChange={handleChange}
          />
          <label
            htmlFor="resume-upload"
            style={{
              ...styles.button,
              transform: uploadHover ? 'scale(1.05)' : 'scale(1)'
            }}
          >
            Choose File
          </label>
          <p style={styles.fileInfo}>📄 PDF, DOC, DOCX • Max 5MB</p>
        </div>

        {/* Create New Section */}
        <div
          style={{
            ...styles.uploadBox,
            borderColor: createHover ? '#c084fc' : '#e5e7eb',
            transform: createHover ? 'translateY(-4px)' : 'translateY(0)',
            boxShadow: createHover ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : 'none'
          }}
          onMouseEnter={() => setCreateHover(true)}
          onMouseLeave={() => setCreateHover(false)}
          onClick={onCreateNew}
        >
          <div style={{
            ...styles.uploadIcon,
            background: 'linear-gradient(to bottom right, #f3e8ff, #fce7f3)',
            transform: createHover ? 'scale(1.1) rotate(6deg)' : 'scale(1)'
          }}>
            <Sparkles color="#9333ea" size={40} />
          </div>
          <h3 style={styles.uploadTitle}>Create New Resume</h3>
          <p style={styles.uploadText}>Build a professional resume from scratch</p>
          <button
            style={{
              ...styles.button,
              background: 'linear-gradient(to right, #9333ea, #ec4899)',
              transform: createHover ? 'scale(1.05)' : 'scale(1)'
            }}
          >
            Start Creating
          </button>
          <p style={styles.fileInfo}>✨ AI-Powered Templates</p>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;