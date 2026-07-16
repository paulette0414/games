"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Folder, FolderPlus, FileText, FileSpreadsheet, Image as ImageIcon,
  File as FileIcon, Upload, Search, Download, Printer, X, ChevronRight, ChevronDown,
  Star, Trash2, Users, Shield, Eye, Pencil, Check, Lock, HardDrive, LogOut, AlertTriangle, UserPlus
} from "lucide-react";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

.dh-root{
  --ink:#0B2A6B; --ink-2:#123A8C; --ink-3:#1A47A3;
  --paper:#F4F8FF; --card:#FFFFFF; --line:#DCE6F7;
  --text:#0F1E3D; --muted:#5C6B8A;
  --blue:#2563EB; --blue-bg:#DBEAFE; --blue-text:#1D4ED8;
  --sky:#0EA5E9; --sky-bg:#E0F2FE; --sky-text:#0369A1;
  --indigo:#4F46E5; --indigo-bg:#E0E7FF; --indigo-text:#4338CA;
  --slate:#475569; --slate-bg:#E2E8F0; --slate-text:#334155;
  --danger:#DC2626; --danger-bg:#FEE2E2; --danger-text:#B91C1C;
  font-family:'Inter',sans-serif; color:var(--text);
  display:flex; height:100vh; background:var(--paper);
}
.dh-root *{box-sizing:border-box;}
.dh-mono{font-family:'IBM Plex Mono',monospace;}

.dh-sidebar{width:268px; background:linear-gradient(180deg,var(--ink) 0%,var(--ink-2) 100%); color:#fff; display:flex; flex-direction:column; flex-shrink:0;}
.dh-brand{padding:22px 20px 18px; display:flex; align-items:center; gap:11px; border-bottom:1px solid rgba(255,255,255,0.12);}
.dh-brand-mark{width:34px;height:34px;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.dh-brand-text{font-family:'Archivo',sans-serif; font-weight:800; font-size:15px; letter-spacing:0.03em; line-height:1.25;}
.dh-brand-sub{font-size:10px; color:rgba(255,255,255,0.55); letter-spacing:0.07em; text-transform:uppercase; margin-top:2px;}
.dh-nav{padding:14px 12px; flex:1; overflow-y:auto;}
.dh-nav-item{display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:8px; cursor:pointer; font-size:13.5px; font-weight:500; color:rgba(255,255,255,0.8); margin-bottom:2px;}
.dh-nav-item:hover{background:rgba(255,255,255,0.08);}
.dh-nav-item.active{background:rgba(255,255,255,0.16); color:#fff;}
.dh-nav-section-label{font-size:10.5px; letter-spacing:0.08em; text-transform:uppercase; color:rgba(255,255,255,0.4); margin:16px 10px 6px;}
.dh-tree-row{display:flex; align-items:center; gap:6px; padding:7px 8px; border-radius:7px; cursor:pointer; font-size:13px; color:rgba(255,255,255,0.78); margin-bottom:1px;}
.dh-tree-row:hover{background:rgba(255,255,255,0.08);}
.dh-tree-row.active{background:rgba(255,255,255,0.16); color:#fff; font-weight:600;}
.dh-tree-caret{width:14px; display:flex; align-items:center; justify-content:center; flex-shrink:0; opacity:0.7;}
.dh-tag-dot{width:7px;height:7px;border-radius:2px; flex-shrink:0;}
.dh-user-box{padding:14px 18px; border-top:1px solid rgba(255,255,255,0.12); display:flex; align-items:center; gap:10px;}
.dh-avatar{width:32px;height:32px;border-radius:8px;background:rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700; flex-shrink:0;}
.dh-logout-btn{background:none; border:none; color:rgba(255,255,255,0.6); cursor:pointer; display:flex; padding:5px;}
.dh-logout-btn:hover{color:#fff;}

.dh-main{flex:1; display:flex; flex-direction:column; min-width:0;}
.dh-topbar{display:flex; align-items:center; justify-content:space-between; padding:16px 26px; border-bottom:1px solid var(--line); background:var(--card); gap:16px;}
.dh-breadcrumb{display:flex; align-items:center; gap:6px; font-size:13.5px; color:var(--muted); flex-wrap:wrap;}
.dh-breadcrumb b{color:var(--text); cursor:pointer;}
.dh-breadcrumb span.crumb{cursor:pointer;}
.dh-breadcrumb span.crumb:hover{color:var(--blue); text-decoration:underline;}
.dh-search{display:flex; align-items:center; gap:8px; background:var(--paper); border:1px solid var(--line); border-radius:8px; padding:7px 12px; width:260px;}
.dh-search input{border:none; background:transparent; outline:none; font-size:13px; width:100%; color:var(--text); font-family:'Inter',sans-serif;}
.dh-actions{display:flex; gap:8px;}
.dh-btn{display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-family:'Inter',sans-serif;}
.dh-btn:active{transform:scale(0.97);}
.dh-btn-dark{background:var(--blue); color:#fff;}
.dh-btn-dark:hover{background:var(--blue-text);}
.dh-btn-outline{background:transparent; color:var(--text); border:1px solid var(--line);}
.dh-btn-outline:hover{background:var(--paper);}
.dh-btn-teal{background:var(--ink); color:#fff;}
.dh-btn-teal:hover{opacity:0.9;}
.dh-btn-danger{background:var(--danger); color:#fff;}
.dh-btn-danger:hover{opacity:0.9;}
.dh-btn:disabled{opacity:0.4; cursor:not-allowed;}

.dh-body{flex:1; overflow-y:auto; padding:26px;}
.dh-h1{font-family:'Archivo',sans-serif; font-size:22px; font-weight:800; margin:0 0 4px;}
.dh-h1-sub{font-size:13px; color:var(--muted); margin:0 0 22px;}

.dh-stats{display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:26px;}
.dh-stat-card{background:var(--card); border:1px solid var(--line); border-radius:12px; padding:16px 18px;}
.dh-stat-label{font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:var(--muted); display:flex; align-items:center; gap:6px; margin-bottom:8px;}
.dh-stat-value{font-family:'Archivo',sans-serif; font-size:26px; font-weight:800; color:var(--ink);}

.dh-section-label{font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:var(--muted); font-weight:700; margin:0 0 12px;}

.dh-folder-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:14px; margin-bottom:30px;}
.dh-folder-card{position:relative; background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 16px 14px; cursor:pointer;}
.dh-folder-card:hover{box-shadow:0 8px 20px rgba(37,99,235,0.1); border-color:#C7D9F5;}
.dh-folder-card:hover .dh-folder-actions{opacity:1;}
.dh-folder-tab{position:absolute; top:0; left:16px; width:36px; height:6px; border-radius:0 0 4px 4px;}
.dh-folder-icon-row{display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;}
.dh-folder-icon-wrap{width:38px;height:38px;border-radius:9px; display:flex; align-items:center; justify-content:center;}
.dh-folder-actions{display:flex; gap:2px; opacity:0; transition:opacity .12s;}
.dh-folder-name{font-weight:700; font-size:14px; margin-bottom:3px;}
.dh-folder-meta{font-size:11.5px; color:var(--muted);}

.dh-file-table{width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--line); border-radius:10px; overflow:hidden;}
.dh-file-table th{text-align:left; font-size:10.5px; text-transform:uppercase; letter-spacing:0.06em; color:var(--muted); padding:10px 14px; border-bottom:1px solid var(--line); font-weight:700; background:var(--paper);}
.dh-file-table td{padding:11px 14px; border-bottom:1px solid var(--line); font-size:13px; vertical-align:middle;}
.dh-file-table tr:last-child td{border-bottom:none;}
.dh-file-table tr.dh-file-row{cursor:pointer;}
.dh-file-table tr.dh-file-row:hover{background:var(--paper);}
.dh-file-name-cell{display:flex; align-items:center; gap:10px; font-weight:600;}
.dh-file-icon{width:30px;height:30px;border-radius:7px; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--blue-bg); color:var(--blue-text);}
.dh-star-btn{background:none;border:none;cursor:pointer;color:var(--line);display:flex;padding:4px;}
.dh-star-btn.active{color:#F59E0B;}
.dh-row-actions{display:flex; gap:4px; justify-content:flex-end;}
.dh-icon-btn{background:none;border:none;cursor:pointer;color:var(--muted);padding:6px;border-radius:6px;display:flex;}
.dh-icon-btn:hover{background:var(--blue-bg); color:var(--blue-text);}

.dh-empty{text-align:center; padding:50px 20px; color:var(--muted); background:var(--card); border:1px dashed var(--line); border-radius:10px;}
.dh-empty b{display:block; color:var(--text); font-family:'Archivo',sans-serif; font-size:15px; margin-bottom:6px;}

.dh-overlay{position:fixed; inset:0; background:rgba(15,30,61,0.5); display:flex; align-items:center; justify-content:center; z-index:50; padding:20px;}
.dh-modal{background:var(--card); border-radius:14px; width:100%; max-width:460px; max-height:90vh; overflow-y:auto; box-shadow:0 20px 50px rgba(0,0,0,0.25);}
.dh-modal-lg{max-width:620px;}
.dh-modal-head{display:flex; align-items:center; justify-content:space-between; padding:18px 20px; border-bottom:1px solid var(--line);}
.dh-modal-title{font-family:'Archivo',sans-serif; font-weight:800; font-size:16px; color:var(--ink);}
.dh-modal-body{padding:20px;}
.dh-field-label{font-size:12px; font-weight:600; color:var(--muted); margin-bottom:6px; display:block;}
.dh-input{width:100%; border:1px solid var(--line); border-radius:8px; padding:10px 12px; font-size:14px; font-family:'Inter',sans-serif; outline:none; margin-bottom:16px;}
.dh-input:focus{border-color:var(--blue); box-shadow:0 0 0 3px var(--blue-bg);}
.dh-swatch-row{display:flex; gap:8px; margin-bottom:20px;}
.dh-swatch{width:26px;height:26px;border-radius:7px; cursor:pointer; border:2px solid transparent; display:flex;align-items:center;justify-content:center;}
.dh-swatch.selected{border-color:var(--ink);}
.dh-modal-footer{display:flex; justify-content:flex-end; gap:8px; padding:14px 20px; border-top:1px solid var(--line);}
.dh-error{background:var(--danger-bg); color:var(--danger-text); padding:9px 12px; border-radius:8px; font-size:12.5px; margin-bottom:14px;}

.dh-preview-tabs{display:flex; gap:4px; padding:0 20px; border-bottom:1px solid var(--line);}
.dh-preview-tab{padding:12px 4px; margin-right:18px; font-size:13px; font-weight:600; color:var(--muted); cursor:pointer; border-bottom:2px solid transparent;}
.dh-preview-tab.active{color:var(--blue); border-color:var(--blue);}
.dh-preview-area{padding:20px; min-height:260px; display:flex; align-items:center; justify-content:center;}
.dh-preview-placeholder{text-align:center; color:var(--muted);}
.dh-detail-row{display:flex; justify-content:space-between; padding:9px 0; border-bottom:1px solid var(--line); font-size:13px;}
.dh-detail-row:last-child{border-bottom:none;}
.dh-detail-row span:first-child{color:var(--muted);}
.dh-detail-row span:last-child{font-weight:600; text-align:right;}

.dh-team-row{display:flex; align-items:center; justify-content:space-between; padding:10px 0; border-bottom:1px solid var(--line);}
.dh-team-row:last-child{border-bottom:none;}
.dh-team-divider{border:none; border-top:1px solid var(--line); margin:16px 0;}

.dh-toast{position:fixed; bottom:22px; left:50%; transform:translateX(-50%); background:var(--ink); color:#fff; padding:11px 18px; border-radius:9px; font-size:13px; z-index:60; box-shadow:0 8px 24px rgba(0,0,0,0.25); display:flex; align-items:center; gap:8px;}
.dh-viewer-note{display:flex; align-items:center; gap:6px; font-size:12px; color:var(--muted); background:var(--paper); border:1px solid var(--line); padding:6px 10px; border-radius:7px;}

.dh-login-wrap{display:flex; height:100vh; width:100%; font-family:'Inter',sans-serif; background:var(--card);}
.dh-login-brand-panel{
  flex:1; min-width:0; position:relative; overflow:hidden;
  background:linear-gradient(160deg,var(--ink) 0%,var(--ink-2) 55%,var(--ink-3) 100%);
  color:#fff; display:flex; flex-direction:column; justify-content:center; padding:60px;
}
.dh-login-brand-panel::before{
  content:''; position:absolute; top:-120px; right:-120px; width:340px; height:340px;
  border-radius:50%; background:rgba(255,255,255,0.06);
}
.dh-login-brand-panel::after{
  content:''; position:absolute; bottom:-160px; left:-100px; width:400px; height:400px;
  border-radius:50%; background:rgba(255,255,255,0.05);
}
.dh-login-brand-mark{width:52px;height:52px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;margin-bottom:28px; position:relative; z-index:1;}
.dh-login-brand-title{font-family:'Archivo',sans-serif; font-weight:800; font-size:32px; line-height:1.25; max-width:440px; position:relative; z-index:1;}
.dh-login-brand-sub{font-size:14.5px; color:rgba(255,255,255,0.65); margin-top:14px; max-width:380px; line-height:1.6; position:relative; z-index:1;}
.dh-login-feature-list{margin-top:40px; display:flex; flex-direction:column; gap:16px; position:relative; z-index:1;}
.dh-login-feature{display:flex; align-items:center; gap:12px; font-size:13.5px; color:rgba(255,255,255,0.85);}
.dh-login-feature-icon{width:34px;height:34px;border-radius:9px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.dh-login-form-panel{width:440px; flex-shrink:0; display:flex; align-items:center; justify-content:center; padding:40px; background:var(--paper);}
.dh-login-card{background:var(--card); border:1px solid var(--line); border-radius:14px; padding:36px 34px; width:100%; max-width:360px; box-shadow:0 10px 40px rgba(15,30,61,0.06);}
.dh-login-title{font-family:'Archivo',sans-serif; font-weight:800; font-size:20px; margin-bottom:4px; color:var(--ink);}
.dh-login-sub{font-size:13px; color:var(--muted); margin-bottom:22px;}
@media (max-width: 860px){
  .dh-login-brand-panel{display:none;}
  .dh-login-form-panel{width:100%;}
}
.dh-demo-creds{background:var(--paper); border-radius:8px; padding:10px 12px; font-size:11.5px; color:var(--muted); margin-top:16px; line-height:1.6;}

.dh-confirm-icon{width:44px;height:44px;border-radius:10px; background:var(--danger-bg); color:var(--danger-text); display:flex; align-items:center; justify-content:center; margin-bottom:14px;}
.dh-role-badge{display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:700; padding:3px 8px; border-radius:6px;}
`;

const COLORS = {
  blue: { dot: "var(--blue)", bg: "var(--blue-bg)", text: "var(--blue-text)" },
  sky: { dot: "var(--sky)", bg: "var(--sky-bg)", text: "var(--sky-text)" },
  indigo: { dot: "var(--indigo)", bg: "var(--indigo-bg)", text: "var(--indigo-text)" },
  slate: { dot: "var(--slate)", bg: "var(--slate-bg)", text: "var(--slate-text)" },
};
const COLOR_KEYS = Object.keys(COLORS);
const ROLE_ICON = { ADMIN: Shield, EDITOR: Pencil, VIEWER: Eye };
const ROLE_LABEL = { ADMIN: "Admin", EDITOR: "Editor", VIEWER: "Viewer" };

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function formatDate(d) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function extOf(name) {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}
function FileTypeIcon({ type, size = 16 }) {
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(type)) return <ImageIcon size={size} />;
  if (["xlsx", "csv", "xls"].includes(type)) return <FileSpreadsheet size={size} />;
  if (["pdf", "docx", "doc", "txt", "pptx"].includes(type)) return <FileText size={size} />;
  return <FileIcon size={size} />;
}

export default function AppShell() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => { setUser(d.user); setLoading(false); });
  }, []);

  if (loading) return null;
  if (!user) return <LoginScreen onLogin={setUser} />;
  return <FileHub user={user} onLogout={() => setUser(null)} />;
}

function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setError(data.error || "Login failed."); return; }
    onLogin(data.user);
  }

  return (
    <div className="dh-login-wrap">
      <style>{CSS}</style>

      <div className="dh-login-brand-panel">
        <div className="dh-login-brand-mark"><Folder size={24} color="#0B2A6B" /></div>
        <div className="dh-login-brand-title">SMME Team<br />Document Vault</div>
        <div className="dh-login-brand-sub">
          One organized place for your team's files — folders, uploads, and approvals,
          all in one secure workspace.
        </div>
        <div className="dh-login-feature-list">
          <div className="dh-login-feature">
            <div className="dh-login-feature-icon"><Folder size={16} /></div>
            Nested folders with color-coded organization
          </div>
          <div className="dh-login-feature">
            <div className="dh-login-feature-icon"><Shield size={16} /></div>
            Role-based access for Admins, Editors, and Viewers
          </div>
          <div className="dh-login-feature">
            <div className="dh-login-feature-icon"><FileText size={16} /></div>
            Instant preview, download, and print for every file
          </div>
        </div>
      </div>

      <div className="dh-login-form-panel">
        <form className="dh-login-card" onSubmit={handleSubmit}>
          <div className="dh-login-title">Welcome back</div>
          <div className="dh-login-sub">Sign in to access your team's documents.</div>
          {error && <div className="dh-error">{error}</div>}
          <label className="dh-field-label">Username</label>
          <input className="dh-input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="juan.admin" autoFocus />
          <label className="dh-field-label">Password</label>
          <input className="dh-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          <button className="dh-btn dh-btn-dark" type="submit" style={{ width: "100%", justifyContent: "center" }} disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
          <div className="dh-demo-creds">
            <b>Demo accounts</b> (password: <span className="dh-mono">password123</span>)<br />
            juan.admin — Admin · maria.editor — Editor · jose.viewer — Viewer
          </div>
        </form>
      </div>
    </div>
  );
}

function FileHub({ user, onLogout }) {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [expanded, setExpanded] = useState(new Set());
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewTab, setPreviewTab] = useState("preview");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("blue");
  const [showTeam, setShowTeam] = useState(false);
  const [team, setTeam] = useState([]);
  const [toast, setToast] = useState(null);
  const [renameFolderData, setRenameFolderData] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", username: "", password: "", role: "VIEWER" });
  const [addMemberError, setAddMemberError] = useState("");
  const fileInputRef = useRef(null);
  const toastTimer = useRef(null);

  const canEdit = user.role !== "VIEWER";
  const canManage = user.role === "ADMIN";

  async function refreshFolders() {
    const res = await fetch("/api/folders");
    const data = await res.json();
    setFolders(data.folders || []);
  }
  async function refreshFiles() {
    const res = await fetch("/api/files");
    const data = await res.json();
    setFiles(data.files || []);
  }

  useEffect(() => { refreshFolders(); refreshFiles(); }, []);

  function showToast(msg) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function pathTo(folderId) {
    const path = [];
    let cur = folders.find((f) => f.id === folderId);
    while (cur) {
      path.unshift(cur);
      cur = folders.find((f) => f.id === cur.parentId);
    }
    return path;
  }

  const childFolders = (parentId) => folders.filter((f) => f.parentId === parentId);
  const filesIn = (folderId) => files.filter((f) => f.folderId === folderId);

  const topLevelFolders = childFolders(null);
  const currentChildFolders = currentFolderId ? childFolders(currentFolderId) : topLevelFolders;
  const currentFiles = currentFolderId ? filesIn(currentFolderId) : [];
  const breadcrumb = currentFolderId ? pathTo(currentFolderId) : [];

  const totalSize = files.reduce((s, f) => s + f.size, 0);
  const recentFiles = [...files].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

  const searchResults = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    return {
      folders: folders.filter((f) => f.name.toLowerCase().includes(q)),
      files: files.filter((f) => f.name.toLowerCase().includes(q)),
    };
  }, [search, folders, files]);

  function toggleExpand(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function toggleStar(file, e) {
    e && e.stopPropagation();
    const res = await fetch(`/api/files/${file.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ starred: !file.starred }),
    });
    if (res.ok) refreshFiles();
  }

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newFolderName.trim(), parentId: currentFolderId, color: newFolderColor }),
    });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || "Could not create the folder."); return; }
    await refreshFolders();
    if (currentFolderId) setExpanded((prev) => new Set(prev).add(currentFolderId));
    showToast(`Created folder "${newFolderName.trim()}"`);
    setNewFolderName(""); setNewFolderColor("blue"); setShowNewFolder(false);
  }

  function handleUploadClick() {
    if (!currentFolderId) { showToast("Open a folder first before uploading."); return; }
    fileInputRef.current?.click();
  }

  async function handleFilesSelected(e) {
    const chosen = Array.from(e.target.files || []);
    if (!chosen.length) return;
    const formData = new FormData();
    formData.append("folderId", currentFolderId);
    chosen.forEach((f) => formData.append("files", f));
    const res = await fetch("/api/files", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || "Upload failed."); return; }
    await refreshFiles();
    showToast(chosen.length > 1 ? `${chosen.length} files uploaded` : `"${chosen[0].name}" uploaded`);
    e.target.value = "";
  }

  function askDeleteFile(id, e) {
    e && e.stopPropagation();
    const file = files.find((f) => f.id === id);
    setConfirmDialog({ type: "file", id, name: file?.name || "this file" });
  }

  function askDeleteFolder(folder) {
    setConfirmDialog({ type: "folder", id: folder.id, name: folder.name });
  }

  function openRenameFolder(folder) {
    setRenameFolderData({ id: folder.id, name: folder.name });
  }

  async function handleRenameFolder() {
    if (!renameFolderData || !renameFolderData.name.trim()) return;
    const res = await fetch(`/api/folders/${renameFolderData.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: renameFolderData.name.trim() }),
    });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || "Rename failed."); return; }
    await refreshFolders();
    showToast(`Renamed to "${renameFolderData.name.trim()}"`);
    setRenameFolderData(null);
  }

  async function handleConfirmDelete() {
    if (!confirmDialog) return;
    setConfirmBusy(true);
    if (confirmDialog.type === "file") {
      const res = await fetch(`/api/files/${confirmDialog.id}`, { method: "DELETE" });
      if (res.ok) { await refreshFiles(); showToast("File deleted."); }
      else { const d = await res.json(); showToast(d.error || "Delete failed."); }
    } else {
      const res = await fetch(`/api/folders/${confirmDialog.id}`, { method: "DELETE" });
      if (res.ok) {
        if (currentFolderId === confirmDialog.id || pathTo(currentFolderId).some((f) => f.id === confirmDialog.id)) {
          const deletedFolder = folders.find((f) => f.id === confirmDialog.id);
          setCurrentFolderId(deletedFolder?.parentId || null);
        }
        await refreshFolders();
        await refreshFiles();
        showToast("Folder deleted.");
      } else {
        const d = await res.json();
        showToast(d.error || "Delete failed.");
      }
    }
    setConfirmBusy(false);
    setConfirmDialog(null);
  }

  function openFile(file) { setSelectedFile(file); setPreviewTab("preview"); }

  function handleDownload(file) {
    const a = document.createElement("a");
    a.href = `/api/files/${file.id}?disposition=attachment`;
    a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  function handlePrint(file) {
    const isPrintable = file.mimeType === "application/pdf" || file.mimeType?.startsWith("image/");
    if (!isPrintable) { showToast("This file type has no browser print preview."); return; }
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed"; iframe.style.right = "0"; iframe.style.bottom = "0";
    iframe.style.width = "0"; iframe.style.height = "0"; iframe.style.border = "0";
    iframe.src = `/api/files/${file.id}`;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch (err) { showToast("Could not print this file."); }
      setTimeout(() => document.body.removeChild(iframe), 1500);
    };
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    onLogout();
  }

  async function openTeam() {
    const res = await fetch("/api/team");
    const data = await res.json();
    setTeam(data.users || []);
    setShowTeam(true);
  }

  async function updateRole(userId, role) {
    const res = await fetch("/api/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || "Update failed."); return; }
    setTeam((prev) => prev.map((m) => (m.id === userId ? data.user : m)));
  }

  async function handleAddMember() {
    setAddMemberError("");
    if (!newMember.name.trim() || !newMember.username.trim() || !newMember.password.trim()) {
      setAddMemberError("Please fill in all fields.");
      return;
    }
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMember),
    });
    const data = await res.json();
    if (!res.ok) { setAddMemberError(data.error || "Could not create the account."); return; }
    setTeam((prev) => [...prev, data.user]);
    setNewMember({ name: "", username: "", password: "", role: "VIEWER" });
    setShowAddMember(false);
    showToast(`Account created for ${data.user.name}`);
  }

  function goDashboard() { setCurrentFolderId(null); setSearch(""); }
  function goFolder(id) { setCurrentFolderId(id); setSearch(""); }

  const RoleIcon = ROLE_ICON[user.role];

  return (
    <div className="dh-root">
      <style>{CSS}</style>
      <input type="file" multiple ref={fileInputRef} style={{ display: "none" }} onChange={handleFilesSelected} />

      <div className="dh-sidebar">
        <div className="dh-brand">
          <div className="dh-brand-mark"><Folder size={17} color="#0B2A6B" /></div>
          <div>
            <div className="dh-brand-text">SMME Team<br />Document Vault</div>
          </div>
        </div>
        <div className="dh-nav">
          <div className={`dh-nav-item ${currentFolderId === null && !search ? "active" : ""}`} onClick={goDashboard}>
            <LayoutDashboard size={16} /> Dashboard
          </div>
          {canManage && (
            <div className="dh-nav-item" onClick={openTeam}>
              <Users size={16} /> Manage Access
            </div>
          )}
          <div className="dh-nav-section-label">Folders</div>
          {topLevelFolders.map((folder) => (
            <FolderTreeNode key={folder.id} folder={folder} depth={0} childFolders={childFolders}
              expanded={expanded} toggleExpand={toggleExpand} currentFolderId={currentFolderId} goFolder={goFolder} />
          ))}
        </div>
        <div className="dh-user-box">
          <div className="dh-avatar">{user.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", gap: 4 }}>
              <RoleIcon size={11} /> {ROLE_LABEL[user.role]}
            </div>
          </div>
          <button className="dh-logout-btn" onClick={handleLogout} title="Logout"><LogOut size={16} /></button>
        </div>
      </div>

      <div className="dh-main">
        <div className="dh-topbar">
          <div className="dh-breadcrumb">
            <b onClick={goDashboard}>Dashboard</b>
            {breadcrumb.map((f) => (
              <React.Fragment key={f.id}>
                <ChevronRight size={13} />
                <span className="crumb" onClick={() => goFolder(f.id)}>{f.name}</span>
              </React.Fragment>
            ))}
          </div>
          <div className="dh-search">
            <Search size={14} color="var(--muted)" />
            <input placeholder="Search files & folders..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="dh-actions">
            {canEdit ? (
              <>
                <button className="dh-btn dh-btn-outline" onClick={() => setShowNewFolder(true)}>
                  <FolderPlus size={15} /> New Folder
                </button>
                <button className="dh-btn dh-btn-dark" onClick={handleUploadClick} disabled={!currentFolderId} title={!currentFolderId ? "Open a folder first" : ""}>
                  <Upload size={15} /> Upload File
                </button>
              </>
            ) : (
              <div className="dh-viewer-note"><Lock size={13} /> View-only access</div>
            )}
          </div>
        </div>

        <div className="dh-body">
          {searchResults ? (
            <SearchResultsView results={searchResults} pathTo={pathTo} onOpenFolder={goFolder} onOpenFile={openFile} onToggleStar={toggleStar} />
          ) : currentFolderId === null ? (
            <>
              <h1 className="dh-h1">Welcome back, {user.name.split(" ")[0]}.</h1>
              <p className="dh-h1-sub">Here's an overview of your document vault.</p>

              <div className="dh-stats">
                <StatCard icon={<Folder size={13} />} label="Folders" value={folders.length} />
                <StatCard icon={<FileIcon size={13} />} label="Files" value={files.length} />
                <StatCard icon={<HardDrive size={13} />} label="Storage Used" value={formatSize(totalSize)} />
                <StatCard icon={<RoleIcon size={13} />} label="Your Role" value={ROLE_LABEL[user.role]} />
              </div>

              <p className="dh-section-label">All Folders</p>
              {topLevelFolders.length === 0 ? (
                <div className="dh-empty"><b>No folders yet</b>{canEdit ? "Click \"New Folder\" to get started." : "Your team hasn't created any folders yet."}</div>
              ) : (
                <div className="dh-folder-grid">
                  {topLevelFolders.map((folder) => (
                    <FolderCard key={folder.id} folder={folder} childFolders={childFolders} filesIn={filesIn} onOpen={() => goFolder(folder.id)} canManage={canManage} onRename={openRenameFolder} onDelete={askDeleteFolder} />
                  ))}
                </div>
              )}

              <p className="dh-section-label">Recently Uploaded</p>
              {recentFiles.length === 0 ? (
                <div className="dh-empty"><b>Nothing uploaded yet</b>Your vault is just getting started.</div>
              ) : (
                <FileTable fileList={recentFiles} folders={folders} showFolder onOpenFile={openFile} onToggleStar={toggleStar} canEdit={canEdit} onDelete={askDeleteFile} />
              )}
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <h1 className="dh-h1" style={{ margin: 0 }}>{folders.find((f) => f.id === currentFolderId)?.name}</h1>
                {canManage && (
                  <>
                    <button className="dh-icon-btn" onClick={() => openRenameFolder(folders.find((f) => f.id === currentFolderId))} title="Rename folder">
                      <Pencil size={15} />
                    </button>
                    <button className="dh-icon-btn" onClick={() => askDeleteFolder(folders.find((f) => f.id === currentFolderId))} title="Delete folder">
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
              <p className="dh-h1-sub">
                {currentChildFolders.length} subfolder{currentChildFolders.length !== 1 ? "s" : ""} · {currentFiles.length} file{currentFiles.length !== 1 ? "s" : ""}
              </p>

              {currentChildFolders.length > 0 && (
                <>
                  <p className="dh-section-label">Subfolders</p>
                  <div className="dh-folder-grid">
                    {currentChildFolders.map((folder) => (
                      <FolderCard key={folder.id} folder={folder} childFolders={childFolders} filesIn={filesIn} onOpen={() => goFolder(folder.id)} canManage={canManage} onRename={openRenameFolder} onDelete={askDeleteFolder} />
                    ))}
                  </div>
                </>
              )}

              <p className="dh-section-label">Files</p>
              {currentFiles.length === 0 ? (
                <div className="dh-empty"><b>No files here yet</b>{canEdit ? "Click \"Upload File\" to add one." : "No files have been uploaded to this folder yet."}</div>
              ) : (
                <FileTable fileList={currentFiles} folders={folders} onOpenFile={openFile} onToggleStar={toggleStar} canEdit={canEdit} onDelete={askDeleteFile} />
              )}
            </>
          )}
        </div>
      </div>

      {showNewFolder && (
        <div className="dh-overlay" onClick={() => setShowNewFolder(false)}>
          <div className="dh-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dh-modal-head">
              <div className="dh-modal-title">New Folder</div>
              <button className="dh-icon-btn" onClick={() => setShowNewFolder(false)}><X size={18} /></button>
            </div>
            <div className="dh-modal-body">
              <label className="dh-field-label">Folder name</label>
              <input className="dh-input" autoFocus value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g. Client Contracts" onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()} />
              <label className="dh-field-label">Color tag</label>
              <div className="dh-swatch-row">
                {COLOR_KEYS.map((c) => (
                  <div key={c} className={`dh-swatch ${newFolderColor === c ? "selected" : ""}`} style={{ background: COLORS[c].dot }} onClick={() => setNewFolderColor(c)}>
                    {newFolderColor === c && <Check size={14} color="#fff" />}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                This will be created inside: <b>{currentFolderId ? folders.find((f) => f.id === currentFolderId)?.name : "Root (top-level)"}</b>
              </div>
            </div>
            <div className="dh-modal-footer">
              <button className="dh-btn dh-btn-outline" onClick={() => setShowNewFolder(false)}>Cancel</button>
              <button className="dh-btn dh-btn-dark" onClick={handleCreateFolder}>Create Folder</button>
            </div>
          </div>
        </div>
      )}

      {selectedFile && (
        <FilePreviewModal file={selectedFile} folders={folders} pathTo={pathTo} onClose={() => setSelectedFile(null)}
          tab={previewTab} setTab={setPreviewTab} onDownload={handleDownload} onPrint={handlePrint} />
      )}

      {showTeam && (
        <div className="dh-overlay" onClick={() => setShowTeam(false)}>
          <div className="dh-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dh-modal-head">
              <div className="dh-modal-title">Manage Access</div>
              <button className="dh-icon-btn" onClick={() => setShowTeam(false)}><X size={18} /></button>
            </div>
            <div className="dh-modal-body">
              {team.map((member) => (
                <div className="dh-team-row" key={member.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="dh-avatar" style={{ background: "var(--blue-bg)", color: "var(--blue-text)" }}>
                      {member.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{member.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{member.username}</div>
                    </div>
                  </div>
                  <select className="dh-input" style={{ margin: 0, width: 110, padding: "6px 8px" }}
                    value={member.role} onChange={(e) => updateRole(member.id, e.target.value)}>
                    <option value="ADMIN">Admin</option>
                    <option value="EDITOR">Editor</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                </div>
              ))}

              {showAddMember ? (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                  <label className="dh-field-label">Full name</label>
                  <input className="dh-input" value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} placeholder="e.g. Ana Reyes" />
                  <label className="dh-field-label">Username</label>
                  <input className="dh-input" value={newMember.username} onChange={(e) => setNewMember({ ...newMember, username: e.target.value })} placeholder="e.g. ana.reyes" />
                  <label className="dh-field-label">Temporary password</label>
                  <input className="dh-input" type="text" value={newMember.password} onChange={(e) => setNewMember({ ...newMember, password: e.target.value })} placeholder="e.g. password123" />
                  <label className="dh-field-label">Role</label>
                  <select className="dh-input" value={newMember.role} onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}>
                    <option value="ADMIN">Admin</option>
                    <option value="EDITOR">Editor</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                  {addMemberError && <div className="dh-error">{addMemberError}</div>}
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="dh-btn dh-btn-outline" onClick={() => { setShowAddMember(false); setAddMemberError(""); }}>Cancel</button>
                    <button className="dh-btn dh-btn-dark" onClick={handleAddMember}>Create Account</button>
                  </div>
                </div>
              ) : (
                <button className="dh-btn dh-btn-outline" style={{ width: "100%", justifyContent: "center", marginTop: 16 }} onClick={() => setShowAddMember(true)}>
                  <UserPlus size={15} /> Add Team Member
                </button>
              )}
            </div>
            <div className="dh-modal-footer">
              <button className="dh-btn dh-btn-dark" onClick={() => { setShowTeam(false); setShowAddMember(false); setAddMemberError(""); }}>Done</button>
            </div>
          </div>
        </div>
      )}

      {renameFolderData && (
        <div className="dh-overlay" onClick={() => setRenameFolderData(null)}>
          <div className="dh-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dh-modal-head">
              <div className="dh-modal-title">Rename Folder</div>
              <button className="dh-icon-btn" onClick={() => setRenameFolderData(null)}><X size={18} /></button>
            </div>
            <div className="dh-modal-body">
              <label className="dh-field-label">Folder name</label>
              <input className="dh-input" autoFocus value={renameFolderData.name}
                onChange={(e) => setRenameFolderData({ ...renameFolderData, name: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handleRenameFolder()} />
            </div>
            <div className="dh-modal-footer">
              <button className="dh-btn dh-btn-outline" onClick={() => setRenameFolderData(null)}>Cancel</button>
              <button className="dh-btn dh-btn-dark" onClick={handleRenameFolder}>Save</button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div className="dh-overlay" onClick={() => !confirmBusy && setConfirmDialog(null)}>
          <div className="dh-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dh-modal-body" style={{ textAlign: "center", paddingTop: 26 }}>
              <div className="dh-confirm-icon" style={{ margin: "0 auto 14px" }}><AlertTriangle size={22} /></div>
              <div className="dh-modal-title" style={{ marginBottom: 8 }}>
                Delete this {confirmDialog.type === "folder" ? "folder" : "file"}?
              </div>
              <p style={{ fontSize: 13.5, color: "var(--muted)", margin: 0 }}>
                {confirmDialog.type === "folder" ? (
                  <>This will permanently delete <b>"{confirmDialog.name}"</b> along with all of its subfolders and files. This cannot be undone.</>
                ) : (
                  <>This will permanently delete <b>"{confirmDialog.name}"</b>. This cannot be undone.</>
                )}
              </p>
            </div>
            <div className="dh-modal-footer" style={{ justifyContent: "center" }}>
              <button className="dh-btn dh-btn-outline" onClick={() => setConfirmDialog(null)} disabled={confirmBusy}>Cancel</button>
              <button className="dh-btn dh-btn-danger" onClick={handleConfirmDelete} disabled={confirmBusy}>
                <Trash2 size={15} /> {confirmBusy ? "Deleting..." : "Yes, delete it"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="dh-toast"><Check size={14} /> {toast}</div>}
    </div>
  );
}

function FolderTreeNode({ folder, depth, childFolders, expanded, toggleExpand, currentFolderId, goFolder }) {
  const kids = childFolders(folder.id);
  const isExpanded = expanded.has(folder.id);
  const isActive = currentFolderId === folder.id;
  return (
    <>
      <div className={`dh-tree-row ${isActive ? "active" : ""}`} style={{ paddingLeft: 8 + depth * 16 }} onClick={() => goFolder(folder.id)}>
        <span className="dh-tree-caret" onClick={(e) => { e.stopPropagation(); kids.length && toggleExpand(folder.id); }}>
          {kids.length > 0 && (isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />)}
        </span>
        <span className="dh-tag-dot" style={{ background: COLORS[folder.color]?.dot || COLORS.blue.dot }} />
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{folder.name}</span>
      </div>
      {isExpanded && kids.map((k) => (
        <FolderTreeNode key={k.id} folder={k} depth={depth + 1} childFolders={childFolders} expanded={expanded} toggleExpand={toggleExpand} currentFolderId={currentFolderId} goFolder={goFolder} />
      ))}
    </>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="dh-stat-card">
      <div className="dh-stat-label">{icon} {label}</div>
      <div className="dh-stat-value">{value}</div>
    </div>
  );
}

function FolderCard({ folder, childFolders, filesIn, onOpen, canManage, onRename, onDelete }) {
  const c = COLORS[folder.color] || COLORS.blue;
  const subCount = childFolders(folder.id).length;
  const fileCount = filesIn(folder.id).length;
  return (
    <div className="dh-folder-card" onClick={onOpen}>
      <div className="dh-folder-tab" style={{ background: c.dot }} />
      <div className="dh-folder-icon-row">
        <div className="dh-folder-icon-wrap" style={{ background: c.bg }}>
          <Folder size={18} color={c.text} />
        </div>
        {canManage && (
          <div className="dh-folder-actions">
            <button className="dh-icon-btn" onClick={(e) => { e.stopPropagation(); onRename(folder); }} title="Rename"><Pencil size={14} /></button>
            <button className="dh-icon-btn" onClick={(e) => { e.stopPropagation(); onDelete(folder); }} title="Delete"><Trash2 size={14} /></button>
          </div>
        )}
      </div>
      <div className="dh-folder-name">{folder.name}</div>
      <div className="dh-folder-meta dh-mono">{subCount ? `${subCount} sub · ` : ""}{fileCount} file{fileCount !== 1 ? "s" : ""}</div>
    </div>
  );
}

function FileTable({ fileList, folders, showFolder, onOpenFile, onToggleStar, canEdit, onDelete }) {
  return (
    <table className="dh-file-table">
      <thead>
        <tr>
          <th></th>
          <th>Name</th>
          {showFolder && <th>Folder</th>}
          <th>Uploaded by</th>
          <th>Date</th>
          <th>Size</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {fileList.map((file) => {
          const type = extOf(file.name);
          return (
            <tr className="dh-file-row" key={file.id} onClick={() => onOpenFile(file)}>
              <td>
                <button className={`dh-star-btn ${file.starred ? "active" : ""}`} onClick={(e) => onToggleStar(file, e)}>
                  <Star size={15} fill={file.starred ? "currentColor" : "none"} />
                </button>
              </td>
              <td>
                <div className="dh-file-name-cell">
                  <div className="dh-file-icon"><FileTypeIcon type={type} /></div>
                  {file.name}
                </div>
              </td>
              {showFolder && <td style={{ color: "var(--muted)" }}>{folders.find((f) => f.id === file.folderId)?.name || "—"}</td>}
              <td style={{ color: "var(--muted)" }}>{file.uploadedBy}</td>
              <td className="dh-mono" style={{ color: "var(--muted)", fontSize: 12 }}>{formatDate(file.createdAt)}</td>
              <td className="dh-mono" style={{ color: "var(--muted)", fontSize: 12 }}>{formatSize(file.size)}</td>
              <td>
                {canEdit && (
                  <div className="dh-row-actions">
                    <button className="dh-icon-btn" onClick={(e) => onDelete(file.id, e)}><Trash2 size={15} /></button>
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function SearchResultsView({ results, pathTo, onOpenFolder, onOpenFile, onToggleStar }) {
  const { folders, files } = results;
  if (folders.length === 0 && files.length === 0) {
    return <div className="dh-empty"><b>No results found</b>Try a different keyword.</div>;
  }
  return (
    <>
      {folders.length > 0 && (
        <>
          <p className="dh-section-label">Folders</p>
          <div className="dh-folder-grid">
            {folders.map((folder) => {
              const c = COLORS[folder.color] || COLORS.blue;
              return (
                <div key={folder.id} className="dh-folder-card" onClick={() => onOpenFolder(folder.id)}>
                  <div className="dh-folder-tab" style={{ background: c.dot }} />
                  <div className="dh-folder-icon-wrap" style={{ background: c.bg }}>
                    <Folder size={18} color={c.text} />
                  </div>
                  <div className="dh-folder-name">{folder.name}</div>
                  <div className="dh-folder-meta">{pathTo(folder.id).map((p) => p.name).join(" / ")}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {files.length > 0 && (
        <>
          <p className="dh-section-label">Files</p>
          <FileTable fileList={files} folders={[]} showFolder={false} onOpenFile={onOpenFile} onToggleStar={onToggleStar} canEdit={false} onDelete={() => {}} />
        </>
      )}
    </>
  );
}

function FilePreviewModal({ file, folders, pathTo, onClose, tab, setTab, onDownload, onPrint }) {
  const type = extOf(file.name);
  const isImage = file.mimeType?.startsWith("image/");
  const isPdf = file.mimeType === "application/pdf";
  const folder = folders.find((f) => f.id === file.folderId);
  const src = `/api/files/${file.id}`;

  return (
    <div className="dh-overlay" onClick={onClose}>
      <div className="dh-modal dh-modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="dh-modal-head">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="dh-file-icon" style={{ width: 34, height: 34 }}><FileTypeIcon type={type} size={17} /></div>
            <div className="dh-modal-title">{file.name}</div>
          </div>
          <button className="dh-icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="dh-preview-tabs">
          <div className={`dh-preview-tab ${tab === "preview" ? "active" : ""}`} onClick={() => setTab("preview")}>Preview</div>
          <div className={`dh-preview-tab ${tab === "details" ? "active" : ""}`} onClick={() => setTab("details")}>Details</div>
        </div>
        <div className="dh-preview-area">
          {tab === "preview" ? (
            isImage ? (
              <img src={src} alt={file.name} style={{ maxWidth: "100%", maxHeight: 320, borderRadius: 8 }} />
            ) : isPdf ? (
              <iframe title="preview" src={src} style={{ width: "100%", height: 340, border: "1px solid var(--line)", borderRadius: 8 }} />
            ) : (
              <div className="dh-preview-placeholder">
                <FileTypeIcon type={type} size={40} />
                <p style={{ marginTop: 10, fontSize: 13 }}>No in-browser preview is available for this file type.</p>
              </div>
            )
          ) : (
            <div style={{ width: "100%" }}>
              <div className="dh-detail-row"><span>File name</span><span>{file.name}</span></div>
              <div className="dh-detail-row"><span>Folder</span><span>{folder ? pathTo(folder.id).map((p) => p.name).join(" / ") : "—"}</span></div>
              <div className="dh-detail-row"><span>Type</span><span>{type.toUpperCase() || "Unknown"}</span></div>
              <div className="dh-detail-row"><span>Size</span><span>{formatSize(file.size)}</span></div>
              <div className="dh-detail-row"><span>Uploaded by</span><span>{file.uploadedBy}</span></div>
              <div className="dh-detail-row"><span>Uploaded on</span><span>{formatDate(file.createdAt)}</span></div>
            </div>
          )}
        </div>
        <div className="dh-modal-footer">
          <button className="dh-btn dh-btn-outline" onClick={() => onPrint(file)}><Printer size={15} /> Print</button>
          <button className="dh-btn dh-btn-teal" onClick={() => onDownload(file)}><Download size={15} /> Download</button>
        </div>
      </div>
    </div>
  );
}
