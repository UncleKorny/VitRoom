import React from "react";
import { Download, FileText, ImageIcon, Film, Music, Archive, File } from "lucide-react";
import './FileAttachmentDisplay.css';

const FileAttachment = ({ file, isModal, isSubmission }) => {
  const SERVER_URL = isSubmission ? 'http://localhost:5000/api/submissions' : 'http://localhost:5000/api/assignments';
  const getFileIcon = () => {
    const type = file.type.split("/")[0];
    const extension = file.fileName.split(".").pop()?.toLowerCase();

    switch (type) {
      case "image":
        return <ImageIcon size={18} />;
      case "video":
        return <Film size={18} />;
      case "audio":
        return <Music size={18} />;
      case "text":
        return <FileText size={18} />;
      default:
        if (extension === "pdf") return <FileText size={18} />;
        if (["zip", "rar", "7z"].includes(extension || "")) return <Archive size={18} />;
        return <File size={18} />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    else if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    else return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    const link = document.createElement("a");
    link.href = `${SERVER_URL}/download/${file.id}`;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpen = () => {
    window.open(`${SERVER_URL}/download/${file.id}`, "_blank");
  };

  return (
    isModal ? (
      <div className="file-attachment" onClick={handleOpen}>
        <div className="file-attachment-icon-modal">{getFileIcon()}</div>
        <span className="file-attachment-name-modal">{file.fileName}</span>
      </div>
    ) : (
      <div className={`${isModal ? 'file-attachment-modal' : 'file-attachment'}`} onClick={handleOpen}>
        <div className="file-icon">{getFileIcon()}</div>
        <div className="file-info">
          <div className="file-name" title={file.fileName}>
            {file.fileName}
          </div>
          <div className="file-size">{formatFileSize(file.size)}</div>
        </div>
        <button
          className="file-download-btn"
          onClick={handleDownload}
          title="Скачать файл"
        >
          <Download size={16} />
        </button>
      </div>

    )
  );
};

export default FileAttachment;