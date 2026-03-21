import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Ban, Play, X, Search, Plus, Trash2, Send, ChevronRight, Pencil, Check, Wand2, Undo2, Redo2, Download, Upload } from 'lucide-react';

// ─── Utilities ───────────────────────────────────────────────────────────────

function getStatusColor(s) {
    if (!s || s === 'ERR') return 'text-red-500';
    if (s >= 400) return 'text-[#d93025]';
    if (s >= 200) return 'text-[#188038]';
    return 'text-[#5a5a5a]';
}

function makeid(len = 9) {
    return Math.random().toString(36).substr(2, len);
}

function b64Encode(str) {
    try { return btoa(Array.from(new TextEncoder().encode(str), b => String.fromCharCode(b)).join('')); }
    catch (e) { return str; }
}

function b64Decode(str) {
    try { return new TextDecoder().decode(Uint8Array.from(atob(str), c => c.charCodeAt(0))); }
    catch (e) { return str; }
}

function urlEncode(str) { try { return encodeURIComponent(str); } catch (e) { return str; } }
function urlDecode(str) { try { return decodeURIComponent(str); } catch (e) { return str; } }

// ─── Tab Label (double-click to rename, right-click for menu) ────────────────

function TabLabel({ label, isActive, onRename, onClose, onDuplicate, onClick }) {
    const [editing, setEditing] = useState(false);
    const [val, setVal] = useState(label);
    const [menu, setMenu] = useState(null); // { x, y }
    const inputRef = useRef(null);

    useEffect(() => { setVal(label); }, [label]);

    // Close menu on outside click
    useEffect(() => {
        if (!menu) return;
        const close = () => setMenu(null);
        window.addEventListener('click', close);
        return () => window.removeEventListener('click', close);
    }, [menu]);

    const commit = () => {
        setEditing(false);
        const trimmed = val.trim();
        if (trimmed) onRename(trimmed);
        else setVal(label);
    };

    return (
        <div style={{ minWidth: 70, position: 'relative' }}>
            <div
                onClick={onClick}
                onDoubleClick={() => { setEditing(true); setTimeout(() => inputRef.current?.select(), 20); }}
                onContextMenu={e => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY }); }}
                className={`flex items-center gap-1 px-3 h-full border-r border-[#ccc] cursor-default shrink-0 max-w-[140px] select-none ${isActive ? 'bg-white font-semibold text-[#333]' : 'bg-[#f3f3f3] text-[#666] hover:bg-[#e8e8e8]'
                    }`}
                style={{ minWidth: 70, height: '100%' }}
            >
                {editing ? (
                    <input
                        ref={inputRef}
                        className="w-full text-[10px] outline-none bg-transparent border-b border-blue-400"
                        value={val}
                        onChange={e => setVal(e.target.value)}
                        onBlur={commit}
                        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setEditing(false); setVal(label); } }}
                        onClick={e => e.stopPropagation()}
                    />
                ) : (
                    <span className="truncate text-[10px]" title={`${label}\n(double-click to rename, right-click for more)`}>{label}</span>
                )}
                <button
                    onClick={e => { e.stopPropagation(); onClose(); }}
                    className="ml-auto p-0.5 rounded hover:bg-red-100 hover:text-red-500 text-[#aaa] shrink-0"
                >
                    <X className="h-2.5 w-2.5" />
                </button>
            </div>

            {/* Tab right-click context menu */}
            {menu && (
                <div
                    className="fixed z-[100] bg-white border border-[#ccc] shadow-lg rounded-sm py-0.5 text-[10px] min-w-[140px]"
                    style={{ top: menu.y, left: menu.x }}
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-[#e8f0fe] text-left"
                        onClick={() => { onDuplicate(); setMenu(null); }}
                    >
                        <Plus className="h-3 w-3 text-blue-500" /> Duplicate Tab
                    </button>
                    <button
                        className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-[#e8f0fe] text-left"
                        onClick={() => { setEditing(true); setMenu(null); setTimeout(() => inputRef.current?.select(), 20); }}
                    >
                        <Pencil className="h-3 w-3 text-[#666]" /> Rename
                    </button>
                    <div className="border-t border-[#eee] my-0.5" />
                    <button
                        className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-red-50 text-red-500 text-left"
                        onClick={() => { onClose(); setMenu(null); }}
                    >
                        <X className="h-3 w-3" /> Close Tab
                    </button>
                </div>
            )}
        </div>
    );
}

// ─── Header Row Editor ───────────────────────────────────────────────────────

function HeaderEditor({ headers, onChange }) {
    return (
        <div className="space-y-1">
            {headers.map((h, idx) => (
                <div key={idx} className="flex gap-1 group items-center">
                    <input
                        className="w-1/3 bg-transparent border-b border-[#eee] focus:border-blue-400 outline-none text-[#888] text-[10px] font-mono"
                        placeholder="Header-Name"
                        value={h.name}
                        onChange={e => { const n = [...headers]; n[idx] = { ...n[idx], name: e.target.value }; onChange(n); }}
                    />
                    <span className="text-[#ccc] text-[10px]">:</span>
                    <input
                        className="flex-1 bg-transparent border-b border-[#eee] focus:border-blue-400 outline-none text-[10px] font-mono"
                        placeholder="value"
                        value={h.value}
                        onChange={e => { const n = [...headers]; n[idx] = { ...n[idx], value: e.target.value }; onChange(n); }}
                    />
                    <button
                        onClick={() => onChange(headers.filter((_, i) => i !== idx))}
                        className="opacity-0 group-hover:opacity-100 p-0.5 shrink-0"
                    >
                        <Trash2 className="h-3 w-3 text-red-400" />
                    </button>
                </div>
            ))}
        </div>
    );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatSize(bytes) {
    if (bytes == null) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatTime(ms) {
    if (ms == null) return '';
    if (ms < 1000) return `${ms} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
}

function tryPretty(text) {
    try { return JSON.stringify(JSON.parse(text), null, 2); }
    catch { return text; }
}

// ─── Repeater Pane ───────────────────────────────────────────────────────────

function RepeaterPane({ tab, onTabChange, onSend, isSending }) {
    const { editUrl, editMethod, editHeaders, editBody, response, resBodyTab, resPanel, reqPanel, reqSearch, resSearch, history, historyIndex } = tab;
    const [magicMenu, setMagicMenu] = useState(null); // { type, field, ref, val }
    const urlRef = useRef(null);
    const bodyRef = useRef(null);
    const lastSnapshot = useRef(null);
    const isInternalAction = useRef(false);

    // Local state for raw editing to prevent cursor jumps
    const [localRaw, setLocalRaw] = useState(null);

    const setField = (key, val) => onTabChange({ ...tab, [key]: val });

    // Undo/Redo Logic
    useEffect(() => {
        if (isInternalAction.current) {
            isInternalAction.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const currentSnapshot = {
                url: editUrl,
                method: editMethod,
                headers: JSON.stringify(editHeaders),
                body: editBody
            };

            if (lastSnapshot.current && JSON.stringify(lastSnapshot.current) === JSON.stringify(currentSnapshot)) {
                return;
            }

            const newHistory = (history || []).slice(0, (historyIndex ?? -1) + 1);
            newHistory.push(currentSnapshot);
            if (newHistory.length > 50) newHistory.shift();

            lastSnapshot.current = currentSnapshot;
            onTabChange({ ...tab, history: newHistory, historyIndex: newHistory.length - 1 });
        }, 1000);

        return () => clearTimeout(timer);
    }, [editUrl, editMethod, editHeaders, editBody]);

    const undo = () => {
        if (historyIndex > 0) {
            isInternalAction.current = true;
            const prev = history[historyIndex - 1];
            const updatedIndex = historyIndex - 1;
            lastSnapshot.current = prev;
            onTabChange({
                ...tab,
                editUrl: prev.url,
                editMethod: prev.method,
                editHeaders: JSON.parse(prev.headers),
                editBody: prev.body,
                historyIndex: updatedIndex
            });
        }
    };

    const redo = () => {
        if (historyIndex < (history?.length || 0) - 1) {
            isInternalAction.current = true;
            const next = history[historyIndex + 1];
            const updatedIndex = historyIndex + 1;
            lastSnapshot.current = next;
            onTabChange({
                ...tab,
                editUrl: next.url,
                editMethod: next.method,
                editHeaders: JSON.parse(next.headers),
                editBody: next.body,
                historyIndex: updatedIndex
            });
        }
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeys = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                undo();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener('keydown', handleKeys);
        return () => window.removeEventListener('keydown', handleKeys);
    }, [history, historyIndex]);

    // Sync structured state to localRaw ONLY when entering raw panel or when history changes
    useEffect(() => {
        if (reqPanel === 'raw') {
            setLocalRaw(getRawRequest());
        }
    }, [reqPanel, historyIndex]); // Sync when tab switches or undo/redo happens

    // Debounced update from raw text back to primary state
    useEffect(() => {
        if (localRaw === null || reqPanel !== 'raw') return;

        const timer = setTimeout(() => {
            const parsed = parseRawRequest(localRaw);
            // Only update if something actually changed to avoid loop
            if (parsed.editUrl !== editUrl ||
                parsed.editMethod !== editMethod ||
                parsed.editBody !== editBody ||
                JSON.stringify(parsed.editHeaders) !== JSON.stringify(editHeaders)) {
                onTabChange({ ...tab, ...parsed });
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [localRaw]);

    const applyTransform = (type, field, ref, currentVal) => {
        if (!ref.current) return;
        const start = ref.current.selectionStart;
        const end = ref.current.selectionEnd;
        const hasSelection = start !== end;
        const textToTransform = hasSelection ? currentVal.substring(start, end) : currentVal;

        let transformed = textToTransform;
        if (type === 'b64e') transformed = b64Encode(textToTransform);
        else if (type === 'b64d') transformed = b64Decode(textToTransform);
        else if (type === 'urle') transformed = urlEncode(textToTransform);
        else if (type === 'urld') transformed = urlDecode(textToTransform);

        if (hasSelection) {
            const newVal = currentVal.substring(0, start) + transformed + currentVal.substring(end);
            setField(field, newVal);
            setTimeout(() => {
                if (ref.current) {
                    ref.current.setSelectionRange(start, start + transformed.length);
                    ref.current.focus();
                }
            }, 0);
        } else {
            setField(field, transformed);
        }
        setMagicMenu(null);
    };

    // Close magic menu on outside click
    useEffect(() => {
        if (!magicMenu) return;
        const close = () => setMagicMenu(null);
        window.addEventListener('click', close);
        return () => window.removeEventListener('click', close);
    }, [magicMenu]);

    const reqMatchCount = useMemo(() => {
        if (!reqSearch) return 0;
        let count = 0;
        const escaped = reqSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'gi');
        const check = (txt) => {
            if (!txt) return;
            const matches = String(txt).match(regex);
            if (matches) count += matches.length;
        };
        check(editUrl);
        editHeaders.forEach(h => { check(h.name); check(h.value); });
        check(editBody);
        return count;
    }, [reqSearch, editUrl, editHeaders, editBody]);

    const resMatchCount = useMemo(() => {
        if (!resSearch || !response) return 0;
        let count = 0;
        const escaped = resSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'gi');
        const check = (txt) => {
            if (!txt) return;
            const matches = String(txt).match(regex);
            if (matches) count += matches.length;
        };
        if (response.body) {
            check(resBodyTab === 'pretty' ? tryPretty(response.body) : response.body);
        }
        if (response.responseHeaders) {
            response.responseHeaders.forEach(h => { check(h.name); check(h.value); });
        }
        return count;
    }, [resSearch, response, resBodyTab]);

    const getRawRequest = () => {
        let raw = `${editMethod} ${editUrl}\n`;
        editHeaders.forEach(h => {
            if (h.name) raw += `${h.name}: ${h.value}\n`;
        });
        raw += `\n${editBody || ''}`;
        return raw;
    };

    const parseRawRequest = (text) => {
        const lines = text.split('\n');
        const firstLine = lines[0] || '';
        const [method, ...urlParts] = firstLine.split(/\s+/);

        const headers = [];
        let bodyIdx = -1;
        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim() === '') {
                bodyIdx = i + 1;
                break;
            }
            const colon = lines[i].indexOf(':');
            if (colon !== -1) {
                headers.push({
                    name: lines[i].slice(0, colon).trim(),
                    value: lines[i].slice(colon + 1).trim()
                });
            }
        }

        return {
            editMethod: (method || 'GET').toUpperCase(),
            editUrl: urlParts.join(' ') || '',
            editHeaders: headers,
            editBody: bodyIdx !== -1 ? lines.slice(bodyIdx).join('\n') : ''
        };
    };

    const getRawResponse = () => {
        if (!response) return '';
        let raw = `HTTP/1.1 ${response.status}\n`;
        (response.responseHeaders || []).forEach(h => {
            raw += `${h.name}: ${h.value}\n`;
        });
        raw += `\n${response.body || ''}`;
        return raw;
    };

    const reqHighlight = (text) => {
        if (!reqSearch || !text) return text;
        const parts = String(text).split(new RegExp(`(${reqSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === reqSearch.toLowerCase()
                ? <span key={i} className="bg-yellow-200 text-black">{part}</span>
                : part
        );
    };

    const resHighlight = (text) => {
        if (!resSearch || !text) return text;
        const parts = String(text).split(new RegExp(`(${resSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === resSearch.toLowerCase()
                ? <span key={i} className="bg-yellow-200 text-black">{part}</span>
                : part
        );
    };

    const methodColor = {
        GET: 'text-[#188038]', POST: 'text-[#e8a000]', PUT: 'text-[#387ce1]',
        DELETE: 'text-[#d93025]', PATCH: 'text-[#8f3bbf]', OPTIONS: 'text-[#aaa]', HEAD: 'text-[#aaa]',
    };

    return (
        <div className="flex flex-col h-full">
            {/* ── URL Bar ── */}
            <div className="flex items-center gap-1.5 px-2 py-1.5 border-b border-[#ccc] bg-[#fafafa] shrink-0 select-none">
                <select
                    className={`bg-white border border-[#ccc] rounded-sm text-[10px] px-1 py-0.5 outline-none font-bold ${methodColor[editMethod] || 'text-[#333]'}`}
                    value={editMethod}
                    onChange={e => setField('editMethod', e.target.value)}
                >
                    {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'].map(m => <option key={m}>{m}</option>)}
                </select>
                <div className="flex gap-0.5 mr-1">
                    <button onClick={undo} disabled={historyIndex <= 0} className="p-1 hover:bg-gray-200 disabled:opacity-30 rounded" title="Undo (Ctrl+Z)">
                        <Undo2 className="h-3 w-3 text-[#5a5a5a]" />
                    </button>
                    <button onClick={redo} disabled={historyIndex >= (history?.length || 0) - 1} className="p-1 hover:bg-gray-200 disabled:opacity-30 rounded" title="Redo (Ctrl+Y)">
                        <Redo2 className="h-3 w-3 text-[#5a5a5a]" />
                    </button>
                </div>
                <div className="flex-1 flex items-center relative gap-1">
                    <input
                        ref={urlRef}
                        className="flex-1 bg-white border border-[#ccc] rounded-sm text-[10px] px-1.5 py-0.5 outline-none focus:border-blue-400 font-mono"
                        placeholder="https://..."
                        value={editUrl}
                        onChange={e => setField('editUrl', e.target.value)}
                    />

                    <div
                        className="flex items-center relative gap-1"
                        onMouseLeave={() => setMagicMenu(null)}
                    >
                        <button
                            onMouseEnter={() => setMagicMenu({ field: 'editUrl', ref: urlRef, val: editUrl })}
                            onClick={(e) => { e.stopPropagation(); setMagicMenu(magicMenu?.field === 'editUrl' ? null : { field: 'editUrl', ref: urlRef, val: editUrl }); }}
                            className={`p-1 rounded hover:bg-gray-200 ${magicMenu?.field === 'editUrl' ? 'bg-gray-200' : ''}`}
                            title="Encoding Tools"
                        >
                            <Wand2 className="h-3 w-3 text-blue-500" />
                        </button>
                        {magicMenu?.field === 'editUrl' && (
                            <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-[#ccc] shadow-lg rounded-sm py-1 text-[10px] min-w-[120px]">
                                <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('urle', 'editUrl', urlRef, editUrl)}>URL Encode</button>
                                <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('urld', 'editUrl', urlRef, editUrl)}>URL Decode</button>
                                <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('b64e', 'editUrl', urlRef, editUrl)}>Base64 Encode</button>
                                <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('b64d', 'editUrl', urlRef, editUrl)}>Base64 Decode</button>
                            </div>
                        )}
                    </div>
                </div>
                <button
                    onClick={onSend}
                    disabled={isSending}
                    className="flex items-center gap-1 px-2.5 py-0.5 bg-[#388ee7] hover:bg-[#2a74c8] disabled:opacity-50 text-white rounded-sm text-[10px] shrink-0"
                >
                    <Play className="h-3 w-3 fill-white" />
                    {isSending ? 'Sending…' : 'Send'}
                </button>
            </div>

            {/* ── Split Pane ── */}
            <div className="flex flex-1 overflow-hidden">

                {/* ══ LEFT: Request ══ */}
                <div className="flex flex-col w-1/2 border-r border-[#ccc] min-w-0">
                    {/* Left tab bar */}
                    <div className="flex h-6 border-b border-[#ccc] bg-[#f3f3f3] shrink-0 items-center px-2 select-none gap-2">
                        <span className="text-[10px] font-semibold text-[#5a5a5a] uppercase">Request</span>

                        <div className="flex items-center bg-white border border-[#ccc] rounded-sm px-1.5 h-[16px] flex-1 max-w-[120px]">
                            <Search className="h-2.5 w-2.5 text-[#5a5a5a] mr-1" />
                            <input
                                className="w-full bg-transparent outline-none text-[9px]"
                                placeholder="Search..."
                                value={reqSearch}
                                onChange={e => setField('reqSearch', e.target.value)}
                            />
                            {reqSearch && (
                                <span className="text-[8px] text-[#888] ml-1 font-bold whitespace-nowrap">
                                    {reqMatchCount} {reqMatchCount === 1 ? 'match' : 'matches'}
                                </span>
                            )}
                        </div>
                        <div className="ml-auto flex">
                            {[['pretty', 'Edit'], ['raw', 'Raw']].map(([k, label]) => (
                                <button key={k} onClick={() => setField('reqPanel', k)}
                                    className={`px-2 h-5 text-[9px] rounded-sm ${reqPanel === k ? 'bg-white border border-[#ccc] font-semibold' : 'text-[#888] hover:text-[#333]'
                                        }`}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Left body */}
                    <div className="flex-1 overflow-hidden flex flex-col bg-white">
                        {reqPanel === 'pretty' ? (
                            <div className="flex-1 overflow-auto p-2 font-mono text-[10px]">
                                <div className="mb-4">
                                    <div className="flex justify-between items-center mb-1.5 border-b border-[#eee] pb-0.5">
                                        <span className="font-bold text-[#5a5a5a] uppercase text-[9px]">Headers</span>
                                        <button
                                            onClick={() => setField('editHeaders', [...editHeaders, { name: '', value: '' }])}
                                            className="flex items-center gap-0.5 text-[#666] hover:text-blue-600 text-[9px] border border-[#ddd] rounded px-1 py-0.5"
                                        >
                                            <Plus className="h-2.5 w-2.5" /> Add
                                        </button>
                                    </div>
                                    <div className="space-y-1">
                                        {editHeaders.map((h, idx) => (
                                            <div key={idx} className="flex gap-1 group items-center">
                                                <input
                                                    className="w-1/3 bg-transparent border-b border-[#eee] focus:border-blue-400 outline-none text-[#888] text-[10px] font-mono"
                                                    placeholder="Name"
                                                    value={h.name}
                                                    onChange={e => { const n = [...editHeaders]; n[idx] = { ...n[idx], name: e.target.value }; setField('editHeaders', n); }}
                                                />
                                                <span className="text-[#ccc]">:</span>
                                                <input
                                                    className="flex-1 bg-transparent border-b border-[#eee] focus:border-blue-400 outline-none text-[10px] font-mono"
                                                    placeholder="Value"
                                                    value={h.value}
                                                    onChange={e => { const n = [...editHeaders]; n[idx] = { ...n[idx], value: e.target.value }; setField('editHeaders', n); }}
                                                />
                                                <button onClick={() => setField('editHeaders', editHeaders.filter((_, i) => i !== idx))} className="opacity-0 group-hover:opacity-100 p-0.5">
                                                    <Trash2 className="h-3 w-3 text-red-400" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="h-1/2 flex flex-col gap-1">
                                    <div className="flex justify-between items-center border-b border-[#eee] pb-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-[#5a5a5a] uppercase text-[9px]">Body</span>
                                        </div>
                                        <div
                                            className="relative"
                                            onMouseLeave={() => setMagicMenu(null)}
                                        >
                                            <button
                                                onMouseEnter={() => setMagicMenu({ field: 'editBody', ref: bodyRef, val: editBody })}
                                                onClick={(e) => { e.stopPropagation(); setMagicMenu(magicMenu?.field === 'editBody' ? null : { field: 'editBody', ref: bodyRef, val: editBody }); }}
                                                className={`p-1 rounded hover:bg-gray-200 ${magicMenu?.field === 'editBody' ? 'bg-gray-200' : ''}`}
                                                title="Encoding Tools"
                                            >
                                                <Wand2 className="h-3 w-3 text-blue-500" />
                                            </button>
                                            {magicMenu?.field === 'editBody' && (
                                                <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-[#ccc] shadow-lg rounded-sm py-1 text-[10px] min-w-[120px]">
                                                    <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('urle', 'editBody', bodyRef, editBody)}>URL Encode</button>
                                                    <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('urld', 'editBody', bodyRef, editBody)}>URL Decode</button>
                                                    <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('b64e', 'editBody', bodyRef, editBody)}>Base64 Encode</button>
                                                    <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left" onClick={() => applyTransform('b64d', 'editBody', bodyRef, editBody)}>Base64 Decode</button>
                                                    <div className="h-[1px] bg-[#eee] my-1" />
                                                    <button className="flex items-center gap-2 px-3 py-1.5 w-full hover:bg-blue-50 text-left font-semibold text-blue-600" onClick={() => {
                                                        try {
                                                            const obj = JSON.parse(editBody);
                                                            setField('editBody', JSON.stringify(obj, null, 2));
                                                        } catch (e) {
                                                            alert('Invalid JSON');
                                                        }
                                                        setMagicMenu(null);
                                                    }}>Beautify JSON</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <textarea
                                        ref={bodyRef}
                                        className="flex-1 p-2 bg-[#fdfdfd] border border-[#eee] rounded outline-none focus:border-blue-300 resize-none text-[10px] min-h-[200px] font-mono"
                                        value={editBody}
                                        onChange={e => setField('editBody', e.target.value)}
                                        placeholder="Request body..."
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col overflow-hidden bg-[#fafafa]">
                                <div className="flex items-center justify-between p-1 px-2 border-b border-[#eee] bg-white">
                                    <span className="text-[9px] text-[#888] italic">Edit raw HTTP-like request below</span>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(getRawRequest())}
                                        className="text-[9px] text-blue-600 hover:text-blue-800 border border-blue-200 rounded px-1.5 py-0.5 bg-white"
                                    >
                                        Copy Raw
                                    </button>
                                </div>
                                <textarea
                                    className="flex-1 p-2 font-mono text-[10px] outline-none bg-white resize-none"
                                    value={localRaw !== null ? localRaw : getRawRequest()}
                                    onChange={e => setLocalRaw(e.target.value)}
                                    spellCheck={false}
                                />
                            </div>
                        )}


                    </div>
                </div>

                {/* ══ RIGHT: Response ══ */}
                <div className="flex flex-col w-1/2 min-w-0 bg-white">
                    {/* Response status bar */}
                    <div className="flex h-6 items-center border-b border-[#ccc] bg-[#f3f3f3] shrink-0 px-2 gap-2 select-none overflow-hidden">
                        {response ? (
                            <>
                                <span className={`text-[10px] font-bold ${getStatusColor(response.status)}`}>
                                    {response.status}
                                </span>
                                {response.time != null && (
                                    <span className="text-[9px] text-[#666] bg-[#e8f5e9] text-[#2e7d32] rounded px-1 py-0.5">
                                        ⏱ {formatTime(response.time)}
                                    </span>
                                )}
                                {response.size != null && (
                                    <span className="text-[9px] bg-[#e3f2fd] text-[#1565c0] rounded px-1 py-0.5">
                                        ↓ {formatSize(response.size) || '0 B'}
                                    </span>
                                )}

                                <div className="flex items-center bg-white border border-[#ccc] rounded-sm px-1.5 h-[16px] min-w-[80px] flex-1 max-w-[120px]">
                                    <Search className="h-2.5 w-2.5 text-[#5a5a5a] mr-1 shrink-0" />
                                    <input
                                        className="w-full bg-transparent outline-none text-[9px]"
                                        placeholder="Search..."
                                        value={resSearch}
                                        onChange={e => setField('resSearch', e.target.value)}
                                    />
                                    {resSearch && (
                                        <span className="text-[8px] text-[#888] ml-1 font-bold whitespace-nowrap">
                                            {resMatchCount} {resMatchCount === 1 ? 'match' : 'matches'}
                                        </span>
                                    )}
                                </div>
                                <div className="ml-auto flex">
                                    {[['body', 'Body'], ['headers', 'Headers']].map(([k, label]) => (
                                        <button key={k} onClick={() => setField('resPanel', k)}
                                            className={`px-2 h-5 text-[9px] rounded-sm ${resPanel === k ? 'bg-white border border-[#ccc] font-semibold' : 'text-[#888] hover:text-[#333]'
                                                }`}>
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <span className="text-[#bbb] text-[9px] italic">
                                {isSending ? 'Waiting for response…' : 'Hit Send to see response'}
                            </span>
                        )}
                    </div>

                    {/* Response body / headers content */}
                    <div className="flex-1 overflow-hidden flex flex-col">
                        {resPanel === 'body' && (
                            <>
                                {/* Raw / Pretty toggle */}
                                <div className="flex h-5 border-b border-[#eee] bg-[#fafafa] shrink-0 px-2 items-center gap-1 select-none">
                                    <span className="text-[9px] text-[#aaa] mr-1">View:</span>
                                    {[['pretty', 'Pretty'], ['raw', 'Raw']].map(([k, label]) => (
                                        <button key={k} onClick={() => setField('resBodyTab', k)}
                                            className={`px-1.5 h-4 text-[9px] rounded-sm ${resBodyTab === k ? 'bg-[#387ce1] text-white' : 'text-[#666] hover:bg-[#eee]'
                                                }`}>
                                            {label}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => navigator.clipboard.writeText(resBodyTab === 'pretty' ? tryPretty(response?.body || '') : getRawResponse())}
                                        className="ml-auto text-[8px] text-blue-600 hover:text-blue-800 border border-blue-100 rounded px-1.5 py-0.5 bg-white font-bold"
                                        title="Copy displayed content"
                                    >
                                        Copy Body
                                    </button>
                                </div>
                                <div className="flex-1 p-2 font-mono text-[10px] overflow-auto whitespace-pre-wrap break-all bg-white">
                                    {response
                                        ? resHighlight(resBodyTab === 'pretty' ? tryPretty(response.body) : response.body) || <span className="text-slate-400 italic">Empty body</span>
                                        : <span className="text-slate-400 italic">{isSending ? 'Waiting for response…' : 'Hit Send to see response'}</span>
                                    }
                                </div>
                            </>
                        )}
                        {resPanel === 'headers' && (
                            <div className="flex-1 overflow-auto p-2 font-mono text-[10px]">
                                {response?.responseHeaders?.length > 0 ? (
                                    <div className="space-y-0.5">
                                        {response.responseHeaders.map((h, i) => (
                                            <div key={i} className="flex gap-2">
                                                <span className="text-[#888] w-36 shrink-0 truncate">{resHighlight(h.name)}:</span>
                                                <span className="break-all text-[#333]">{resHighlight(h.value)}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-slate-400 italic text-[9px]">
                                        {response ? 'No response headers.' : isSending ? 'Waiting…' : 'Send a request first.'}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>


        </div>
    );
}

// ─── App ─────────────────────────────────────────────────────────────────────


function createRepeaterTab(overrides = {}) {
    return {
        id: makeid(),
        label: 'Tab ' + (overrides._n || '1'),
        editUrl: '',
        editMethod: 'GET',
        editHeaders: [],
        editBody: '',
        response: null,
        resBodyTab: 'pretty',
        resPanel: 'body',
        reqPanel: 'pretty',
        reqSearch: '',
        resSearch: '',
        isSending: false,
        history: [],
        historyIndex: -1,
        ...overrides,
    };
}

function App() {
    const [requests, setRequests] = useState([]);
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [historyFilter, setHistoryFilter] = useState('');
    const [mainView, setMainView] = useState('history'); // 'history' | 'repeater'
    const [contextMenu, setContextMenu] = useState(null); // { x, y, req }
    const [showFooter, setShowFooter] = useState(true);
    const [error, setError] = useState(null);

    // ── Repeater Tabs ──
    const tabCounter = useRef(1);
    const [repeaterTabs, setRepeaterTabs] = useState(() => [createRepeaterTab({ label: 'Tab 1' })]);
    const [activeRepeaterTabId, setActiveRepeaterTabId] = useState(() => null);

    useEffect(() => {
        const timer = setTimeout(() => setShowFooter(false), 5000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!activeRepeaterTabId && repeaterTabs.length > 0) {
            setActiveRepeaterTabId(repeaterTabs[0].id);
        }
    }, [repeaterTabs, activeRepeaterTabId]);

    // ── Network capture ──
    useEffect(() => {
        if (typeof chrome !== 'undefined' && chrome.devtools && chrome.devtools.network) {
            const handleRequest = (request) => {
                const reqObj = {
                    id: makeid(),
                    method: request.request.method,
                    url: request.request.url,
                    status: request.response.status,
                    time: Math.round(request.time),
                    requestHeaders: request.request.headers || [],
                    responseHeaders: request.response.headers || [],
                    requestBody: request.request.postData?.text || '',
                    responseBody: null,
                    raw: request,
                };
                request.getContent((content) => {
                    setRequests(prev => prev.map(r => r.id === reqObj.id ? { ...r, responseBody: content } : r));
                });
                setRequests((prev) => [reqObj, ...prev].slice(0, 500));
            };
            chrome.devtools.network.onRequestFinished.addListener(handleRequest);
            return () => chrome.devtools.network.onRequestFinished.removeListener(handleRequest);
        } else {
            setRequests([
                { id: '1', method: 'GET', url: 'https://api.example.com/v1/users', status: 200, time: 120, requestHeaders: [{ name: 'Authorization', value: 'Bearer token123' }], responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], requestBody: '', responseBody: '[{"id": 1}]' },
                { id: '2', method: 'POST', url: 'https://api.example.com/v1/login', status: 401, time: 45, requestHeaders: [{ name: 'Content-Type', value: 'application/json' }], responseHeaders: [{ name: 'Server', value: 'nginx' }], requestBody: '{"user": "admin"}', responseBody: '{"error": "Unauthorized"}' },
            ]);
        }
    }, []);

    // Close context menu on click
    useEffect(() => {
        const close = () => setContextMenu(null);
        window.addEventListener('click', close);
        return () => window.removeEventListener('click', close);
    }, []);

    const filteredRequests = useMemo(() =>
        requests.filter(r => r.url.toLowerCase().includes(historyFilter.toLowerCase())),
        [requests, historyFilter]
    );

    // ── Send request from active repeater tab ──
    const handleSend = useCallback(async (tabId) => {
        // Read the LATEST tab state directly from the setter to avoid stale closure
        let currentTab = null;
        setRepeaterTabs(prev => {
            currentTab = prev.find(t => t.id === tabId) || null;
            return prev.map(t => t.id === tabId ? { ...t, isSending: true, activeTab: 'response' } : t);
        });

        // Wait one tick so React flushes the isSending=true update
        await new Promise(r => setTimeout(r, 0));

        if (!currentTab) return;

        const tab = currentTab;
        const trimmedUrl = (tab.editUrl || '').trim();
        if (!trimmedUrl) {
            setError('Please enter a URL');
            setRepeaterTabs(prev => prev.map(t => t.id === tabId ? { ...t, isSending: false } : t));
            return;
        }

        const headerMap = {};
        tab.editHeaders.forEach(h => {
            const name = (h.name || '').trim();
            // Validate header name according to RFC 7230 (token characters only, no spaces or colons)
            if (name && /^[!#$%&'*+-.^_`|~0-9a-zA-Z]+$/.test(name)) {
                headerMap[name] = h.value || '';
            }
        });

        try {
            const cleanMethod = (tab.editMethod || 'GET').trim().toUpperCase();
            const fetchOptions = {
                method: cleanMethod,
                headers: headerMap,
            };
            if (cleanMethod !== 'GET' && cleanMethod !== 'HEAD' && tab.editBody) {
                fetchOptions.body = tab.editBody;
            }

            const startTime = Date.now();
            const res = await fetch(trimmedUrl, fetchOptions);
            const body = await res.text();
            const elapsed = Date.now() - startTime;
            const size = new Blob([body]).size;
            const responseHeaders = [...res.headers.entries()].map(([name, value]) => ({ name, value }));

            setRepeaterTabs(prev => prev.map(t => t.id === tabId ? {
                ...t,
                isSending: false,
                response: { status: res.status, body, responseHeaders, time: elapsed, size },
            } : t));

            // Record this in the global history list so it stays "retained"
            const histItem = {
                id: makeid(),
                method: cleanMethod,
                url: trimmedUrl,
                status: res.status,
                time: elapsed,
                requestHeaders: tab.editHeaders,
                responseHeaders,
                requestBody: tab.editBody,
                responseBody: body,
            };
            setRequests(prev => [histItem, ...prev].slice(0, 500));
        } catch (err) {
            setRepeaterTabs(prev => prev.map(t => t.id === tabId ? { ...t, isSending: false } : t));
            setError(err.message || String(err));
        }

    }, []);

    // ── Send to Repeater ──
    const sendToRepeater = useCallback((req) => {
        tabCounter.current += 1;
        const label = req.url.split('/').pop()?.split('?')[0] || `Tab ${tabCounter.current}`;
        const newTab = createRepeaterTab({
            _n: tabCounter.current,
            label: label.length > 18 ? label.slice(0, 18) + '…' : label,
            editUrl: req.url,
            editMethod: req.method,
            editHeaders: [...(req.requestHeaders || [])],
            editBody: req.requestBody || '',
        });
        setRepeaterTabs(prev => [...prev, newTab]);
        setActiveRepeaterTabId(newTab.id);
        setMainView('repeater');
    }, []);

    const addRepeaterTab = () => {
        tabCounter.current += 1;
        const t = createRepeaterTab({ label: `Tab ${tabCounter.current}` });
        setRepeaterTabs(prev => [...prev, t]);
        setActiveRepeaterTabId(t.id);
    };

    const closeRepeaterTab = (id) => {
        setRepeaterTabs(prev => {
            const next = prev.filter(t => t.id !== id);
            if (activeRepeaterTabId === id) {
                setActiveRepeaterTabId(next[next.length - 1]?.id || null);
            }
            return next.length ? next : [createRepeaterTab({ label: 'Tab 1' })];
        });
    };

    const renameRepeaterTab = (id, label) => {
        setRepeaterTabs(prev => prev.map(t => t.id === id ? { ...t, label } : t));
    };

    const duplicateRepeaterTab = (id) => {
        tabCounter.current += 1;
        setRepeaterTabs(prev => {
            const src = prev.find(t => t.id === id);
            if (!src) return prev;
            const copy = {
                ...src,
                id: makeid(),
                label: src.label + ' (copy)',
                response: null,   // fresh — user can compare after sending
                isSending: false,
                editHeaders: [...src.editHeaders.map(h => ({ ...h }))],
            };
            // Insert right after the source tab
            const idx = prev.findIndex(t => t.id === id);
            const next = [...prev];
            next.splice(idx + 1, 0, copy);
            setActiveRepeaterTabId(copy.id);
            return next;
        });
    };

    const updateTab = (updated) => {
        setRepeaterTabs(prev => prev.map(t => t.id === updated.id ? updated : t));
    };

    const activeRepeaterTab = repeaterTabs.find(t => t.id === activeRepeaterTabId);

    const handleExport = () => {
        const data = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            tabs: repeaterTabs
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `api-collection-${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (data.tabs && Array.isArray(data.tabs)) {
                    // Update tab IDs if they already exist to avoid key collisions
                    const cleanTabs = data.tabs.map(t => ({ ...t, id: makeid() }));
                    setRepeaterTabs(prev => [...prev, ...cleanTabs]);
                    setActiveRepeaterTabId(cleanTabs[0].id);
                    setMainView('repeater');
                } else {
                    alert('Invalid collection file format.');
                }
            } catch (err) {
                alert('Error parsing JSON: ' + err.message);
            }
            e.target.value = ''; // Reset input
        };
        reader.readAsText(file);
    };

    return (
        <div className="flex h-screen flex-col bg-[#f3f3f3] text-[#333] text-[11px] font-sans relative">
            {error && (
                <div className="absolute top-9 left-1/2 -translate-x-1/2 z-[1000] bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
                    <Ban className="h-4 w-4" />
                    <span className="font-medium">{error}</span>
                    <button onClick={() => setError(null)} className="ml-2 hover:bg-red-100 p-1 rounded transition-colors">
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
            {/* ── Top-level toolbar ── */}
            <div className="flex h-7 items-center border-b border-[#ccc] bg-[#f3f3f3] px-1 shrink-0 gap-1.5 select-none">
                <button onClick={() => { setRequests([]); setSelectedHistory(null); }} className="hover:bg-[#dadada] p-1 rounded" title="Clear History">
                    <Ban className="h-3.5 w-3.5 text-[#5a5a5a]" />
                </button>
                <div className="h-4 w-[1px] bg-[#ccc]" />
                <div className="flex items-center bg-white border border-[#ccc] rounded-sm px-1.5 h-[18px] w-48">
                    <Search className="h-3 w-3 text-[#5a5a5a] mr-1" />
                    <input type="text" placeholder="Filter requests" className="w-full bg-transparent outline-none text-[10px]" value={historyFilter} onChange={e => setHistoryFilter(e.target.value)} />
                    {historyFilter && <X className="h-3 w-3 text-[#5a5a5a] cursor-pointer" onClick={() => setHistoryFilter('')} />}
                </div>
                <div className="h-4 w-[1px] bg-[#ccc]" />
                {/* View toggle */}
                <div className="flex items-center bg-white border border-[#ccc] rounded-sm overflow-hidden h-[18px]">
                    <button onClick={() => setMainView('history')} className={`px-2 h-full text-[9px] ${mainView === 'history' ? 'bg-[#387ce1] text-white' : 'hover:bg-[#eee]'}`}>History</button>
                    <button onClick={() => setMainView('repeater')} className={`px-2 h-full text-[9px] flex items-center gap-1 ${mainView === 'repeater' ? 'bg-[#387ce1] text-white' : 'hover:bg-[#eee]'}`}>
                        Repeater
                        {repeaterTabs.length > 0 && <span className={`rounded-full text-[8px] px-1 ${mainView === 'repeater' ? 'bg-white/30' : 'bg-blue-100 text-blue-700'}`}>{repeaterTabs.length}</span>}
                    </button>
                </div>
                <div className="h-4 w-[1px] bg-[#ccc]" />
                <div className="flex items-center gap-1">
                    <button onClick={handleExport} className="hover:bg-[#dadada] p-1 rounded" title="Export Collection (JSON)">
                        <Download className="h-3.5 w-3.5 text-[#5a5a5a]" />
                    </button>
                    <label className="hover:bg-[#dadada] p-1 rounded cursor-pointer" title="Import Collection (JSON)">
                        <Upload className="h-3.5 w-3.5 text-[#5a5a5a]" />
                        <input type="file" className="hidden" accept=".json" onChange={handleImport} />
                    </label>
                </div>
            </div>

            {/* ── Main Content ── */}
            {mainView === 'history' ? (
                <div className="flex flex-1 overflow-hidden">
                    {/* Request List */}
                    <div className={`${selectedHistory ? 'w-2/5' : 'w-full'} flex flex-col border-r border-[#ccc] bg-white min-w-0`}>
                        <div className="flex bg-[#f3f3f3] border-b border-[#ccc] text-[#5a5a5a] shrink-0 font-medium h-[22px] items-center select-none">
                            <div className="px-1.5 border-r border-[#ccc] flex-1 truncate">Name</div>
                            <div className="px-1.5 border-r border-[#ccc] w-14">Status</div>
                            <div className="px-1.5 border-r border-[#ccc] w-14">Method</div>
                            <div className="px-1.5 w-14">Time</div>
                        </div>
                        <div className="overflow-auto flex-1">
                            {filteredRequests.map((req) => (
                                <div
                                    key={req.id}
                                    onClick={() => setSelectedHistory(req)}
                                    onContextMenu={e => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, req }); }}
                                    className={`flex items-center border-b border-[#eee] min-h-[22px] cursor-default select-none ${selectedHistory?.id === req.id ? 'bg-[#387ce1] text-white' : 'bg-white hover:bg-[#e8f0fe]'
                                        }`}
                                >
                                    <div className="px-1.5 flex-1 truncate" title={req.url}>{req.url.split('/').pop() || req.url}</div>
                                    <div className={`px-1.5 w-14 font-mono ${selectedHistory?.id === req.id ? 'text-white' : getStatusColor(req.status)}`}>{req.status}</div>
                                    <div className="px-1.5 w-14">{req.method}</div>
                                    <div className={`px-1.5 w-14 ${selectedHistory?.id === req.id ? 'text-white/80' : 'text-[#888]'}`}>{req.time}ms</div>
                                </div>
                            ))}
                            {filteredRequests.length === 0 && (
                                <div className="text-center text-[#aaa] p-4 text-[10px]">No requests captured yet.</div>
                            )}
                        </div>
                    </div>

                    {/* History Detail View (read-only) */}
                    {selectedHistory && (
                        <div className="flex-1 flex flex-col bg-white overflow-hidden min-w-0">
                            <div className="flex h-7 items-center border-b border-[#ccc] bg-[#f3f3f3] shrink-0 px-2 gap-2 select-none">
                                <span className="text-[10px] truncate text-[#666] flex-1" title={selectedHistory.url}>{selectedHistory.url}</span>
                                <button
                                    onClick={() => sendToRepeater(selectedHistory)}
                                    className="flex items-center gap-1 px-2 py-0.5 bg-[#eeeeee] border border-[#ccc] hover:bg-[#dadada] rounded-sm text-[10px] shrink-0"
                                    title="Send to Repeater"
                                >
                                    <Send className="h-3 w-3 text-blue-600" />
                                    <span>Send to Repeater</span>
                                </button>
                                <button onClick={() => setSelectedHistory(null)} className="p-1 hover:bg-[#dadada] rounded">
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-auto p-2 font-mono text-[10px] space-y-4">
                                <section>
                                    <h4 className="font-bold text-[#5a5a5a] mb-1 uppercase text-[9px]">General</h4>
                                    <div className="space-y-0.5 pl-2">
                                        <div className="flex gap-2"><span className="text-[#888] w-24 shrink-0">URL:</span><span className="break-all">{selectedHistory.url}</span></div>
                                        <div className="flex gap-2"><span className="text-[#888] w-24 shrink-0">Method:</span><span>{selectedHistory.method}</span></div>
                                        <div className="flex gap-2"><span className="text-[#888] w-24 shrink-0">Status:</span><span className={getStatusColor(selectedHistory.status)}>{selectedHistory.status}</span></div>
                                        <div className="flex gap-2"><span className="text-[#888] w-24 shrink-0">Time:</span><span>{selectedHistory.time}ms</span></div>
                                    </div>
                                </section>
                                <section>
                                    <h4 className="font-bold text-[#5a5a5a] mb-1 uppercase text-[9px]">Request Headers</h4>
                                    <div className="space-y-0.5 pl-2">
                                        {selectedHistory.requestHeaders.map((h, i) => (
                                            <div key={i} className="flex gap-2"><span className="text-[#888] w-32 shrink-0">{h.name}:</span><span className="break-all">{h.value}</span></div>
                                        ))}
                                    </div>
                                </section>
                                {selectedHistory.requestBody && (
                                    <section>
                                        <h4 className="font-bold text-[#5a5a5a] mb-1 uppercase text-[9px]">Request Body</h4>
                                        <div className="pl-2 p-2 bg-[#f8f8f8] rounded whitespace-pre-wrap break-all">{selectedHistory.requestBody}</div>
                                    </section>
                                )}
                                <section>
                                    <h4 className="font-bold text-[#5a5a5a] mb-1 uppercase text-[9px]">Response Body</h4>
                                    <div className="pl-2 p-2 bg-[#f8f8f8] rounded whitespace-pre-wrap break-all">
                                        {selectedHistory.responseBody || <span className="text-slate-400 italic">No content available.</span>}
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                /* ── Repeater View ── */
                <div className="flex flex-col flex-1 overflow-hidden">
                    {/* Tab Bar */}
                    <div className="flex items-center border-b border-[#ccc] bg-[#f3f3f3] h-7 overflow-x-auto shrink-0 scrollbar-hide select-none">
                        {repeaterTabs.map(tab => (
                            <TabLabel
                                key={tab.id}
                                label={tab.label}
                                isActive={activeRepeaterTabId === tab.id}
                                onClick={() => setActiveRepeaterTabId(tab.id)}
                                onRename={label => renameRepeaterTab(tab.id, label)}
                                onClose={() => closeRepeaterTab(tab.id)}
                                onDuplicate={() => duplicateRepeaterTab(tab.id)}
                            />
                        ))}
                        <button
                            onClick={addRepeaterTab}
                            className="px-2 h-full text-[#666] hover:bg-[#e5e5e5] shrink-0"
                            title="New Tab"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    {/* Active Tab Content */}
                    <div className="flex-1 overflow-hidden">
                        {activeRepeaterTab ? (
                            <RepeaterPane
                                key={activeRepeaterTab.id}
                                tab={activeRepeaterTab}
                                onTabChange={updateTab}
                                onSend={() => handleSend(activeRepeaterTab.id)}
                                isSending={activeRepeaterTab.isSending}
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-[#aaa] text-[10px]">
                                Click <Plus className="mx-1 h-3 w-3" /> to add a new tab
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Context Menu ── */}
            {contextMenu && (
                <div
                    className="fixed z-50 bg-white border border-[#ccc] shadow-md rounded-sm py-0.5 text-[10px]"
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        className="flex items-center gap-2 px-3 py-1 w-full hover:bg-[#e8f0fe] text-left"
                        onClick={() => { sendToRepeater(contextMenu.req); setContextMenu(null); }}
                    >
                        <Send className="h-3 w-3 text-blue-500" /> Send to Repeater
                    </button>
                    {activeRepeaterTabId && (
                        <button
                            className="flex items-center gap-2 px-3 py-1 w-full hover:bg-[#e8f0fe] text-left"
                            onClick={() => {
                                const activeTab = repeaterTabs.find(t => t.id === activeRepeaterTabId);
                                if (activeTab && contextMenu.req.requestBody) {
                                    updateTab({
                                        ...activeTab,
                                        editBody: (activeTab.editBody ? activeTab.editBody + '\n' : '') + contextMenu.req.requestBody
                                    });
                                }
                                setContextMenu(null);
                            }}
                        >
                            <Plus className="h-3 w-3 text-green-600" /> Append Body to Active Tab
                        </button>
                    )}
                </div>
            )}
            {/* ── Footer ── */}
            {showFooter && (
                <div className="flex h-5 items-center justify-center border-t border-[#ccc] bg-[#f3f3f3] text-[9px] text-[#888] shrink-0 gap-1 select-none">
                    <span>Developed by</span>
                    <a
                        href="https://linkedin.com/in/ruturajsharbidre"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-medium"
                    >
                        Ruturaj Sharbidre
                    </a>
                </div>
            )}
        </div>
    );
}

export default App;
