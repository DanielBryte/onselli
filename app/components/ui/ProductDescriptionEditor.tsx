'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import { Bold, Italic, Link2, List, Underline as UnderlineIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Input from '@/app/components/ui/Input';
import Button from '@/app/components/ui/Button';

function documentValue(value: string) {
  try {
    const parsed = JSON.parse(value);
    if (parsed?.type === 'doc' && Array.isArray(parsed.content)) return parsed;
  } catch { /* Legacy descriptions are plain text. */ }
  return { type: 'doc', content: value.split(/\n+/).map((text) => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] })) };
}

export default function ProductDescriptionEditor({ id, value, onChange, invalid, placeholder, describedBy }: {
  id: string;
  value: string;
  onChange: (json: string, plainText: string) => void;
  invalid?: boolean;
  placeholder: string;
  describedBy?: string;
}) {
  const [empty, setEmpty] = useState(true);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');
  const editorRootRef = useRef<HTMLDivElement>(null);
  const linkButtonRef = useRef<HTMLButtonElement>(null);
  const linkPopoverRef = useRef<HTMLDivElement>(null);
  const linkUrlInputRef = useRef<HTMLInputElement>(null);
  const [linkPopoverLeft, setLinkPopoverLeft] = useState(8);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        // Tiptap 3 includes these in StarterKit; disable them here because
        // this editor supplies configured instances immediately below.
        link: false,
        underline: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
    ],
    content: documentValue(value),
    onUpdate: ({ editor: current }) => {
      const text = current.getText({ blockSeparator: '\n' });
      setEmpty(!text.trim());
      onChange(JSON.stringify(current.getJSON()), text);
    },
    editorProps: { attributes: { id, class: 'product-description-editor__body min-h-[150px] px-4 py-[14px] text-[16px] leading-[1.65] font-normal text-[#202522] outline-none max-sm:min-h-[132px] max-sm:p-3 max-sm:text-[15px] [&_p]:mb-[10px] [&_p:last-child]:mb-0 [&_ul]:my-[10px] [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-[10px] [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:text-[#202522] [&_ol]:text-[#202522] [&_li]:mb-1 [&_li]:pl-0.5 [&_li]:[display:list-item] [&_li]:text-[#202522] [&_li::marker]:text-[#075c41] [&_li_p]:m-0 [&_li_p]:[display:inline] [&_::selection]:bg-[#cfe7da] [&_::selection]:text-[#17241c] [&_u]:underline [&_u]:underline-offset-[3px] [&_strong]:font-bold [&_strong]:text-[#111a14] [&_b]:font-bold [&_b]:text-[#111a14] [&_em]:italic [&_i]:italic [&_a]:font-semibold [&_a]:text-[#075c41] [&_a]:underline [&_a]:underline-offset-2', 'data-placeholder': placeholder, role: 'textbox', 'aria-multiline': 'true', 'aria-required': 'true', 'aria-label': 'Product description', ...(invalid ? { 'aria-invalid': 'true' } : {}), ...(describedBy ? { 'aria-describedby': describedBy } : {}) } },
  });

  useEffect(() => {
    if (!editor) return;
    const current = JSON.stringify(editor.getJSON());
    if (value && value !== current) editor.commands.setContent(documentValue(value), { emitUpdate: false });
    setEmpty(editor.isEmpty);
  }, [editor, value]);

  useEffect(() => {
    if (!linkPopoverOpen) return;
    const button = linkButtonRef.current;
    const root = editorRootRef.current;
    if (button && root) {
      const buttonRect = button.getBoundingClientRect();
      const rootRect = root.getBoundingClientRect();
      const popoverWidth = Math.min(240, root.clientWidth - 16);
      setLinkPopoverLeft(Math.max(8, Math.min(buttonRect.left - rootRect.left, root.clientWidth - popoverWidth - 8)));
    }
    linkUrlInputRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!linkPopoverRef.current?.contains(target) && !linkButtonRef.current?.contains(target)) setLinkPopoverOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLinkPopoverOpen(false);
        linkButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [linkPopoverOpen]);

  const activeEditor = editor;
  if (!activeEditor) return <div className="product-description-editor rounded-[14px] border border-[#d7e2db] bg-[#f7f8f7]" aria-busy="true" />;
  function openLinkDialog() {
    const { from, to } = activeEditor!.state.selection;
    setLinkText(activeEditor!.state.doc.textBetween(from, to, ' '));
    setLinkUrl(activeEditor!.getAttributes('link').href ?? '');
    setLinkError('');
    setLinkPopoverOpen(true);
  }
  function addLink() {
    const text = linkText.trim();
    if (!text) { setLinkError('Enter the text you want people to click.'); return; }
    let href: string;
    try {
      const parsed = new URL(linkUrl.trim());
      if (!['https:', 'http:', 'mailto:'].includes(parsed.protocol)) throw new Error();
      href = parsed.href;
    } catch { setLinkError('Enter a valid web address or email link.'); return; }
    activeEditor!.chain().focus().insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] }).run();
    setLinkPopoverOpen(false);
  }
  const actions = [
    { label: 'Bold', icon: Bold, active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', icon: Italic, active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', icon: UnderlineIcon, active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'Bulleted list', icon: List, active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: editor.isActive('link') ? 'Remove link' : 'Add link', icon: Link2, active: editor.isActive('link'), run: () => {
      if (editor.isActive('link')) { editor.chain().focus().unsetLink().run(); return; }
      openLinkDialog();
    } },
  ];

  return <div ref={editorRootRef} className={`product-description-editor relative overflow-visible rounded-[14px] border bg-[#f7f8f7] transition-[border-color,background-color] duration-150 focus-within:border-[#087653] focus-within:bg-surface [&[data-empty=true]_.product-description-editor__body::before]:pointer-events-none [&[data-empty=true]_.product-description-editor__body::before]:float-left [&[data-empty=true]_.product-description-editor__body::before]:h-0 [&[data-empty=true]_.product-description-editor__body::before]:text-[#819087] [&[data-empty=true]_.product-description-editor__body::before]:content-[attr(data-placeholder)] ${invalid ? 'border-[#c93d35]' : 'border-[#d7e2db]'}`} data-empty={empty} data-placeholder={placeholder}>
    <div className="flex items-center gap-1 border-b border-[#e1e8e3] px-[9px] py-[7px]" role="toolbar" aria-label="Description formatting">
      {actions.map(({ label, icon: Icon, active, run }) => <button key={label} ref={label === 'Add link' || label === 'Remove link' ? linkButtonRef : undefined} type="button" aria-label={label} aria-pressed={active} aria-expanded={label === 'Add link' ? linkPopoverOpen : undefined} title={label} className={`grid size-9 cursor-pointer place-items-center rounded-lg text-[#34473c] transition-colors hover:bg-[#e8f1eb] hover:text-[#075c41] focus-visible:outline-2 focus-visible:outline-[#087653] focus-visible:outline-offset-1 ${active ? 'bg-[#e8f1eb] text-[#075c41]' : 'bg-transparent'}`} onMouseDown={(event) => event.preventDefault()} onClick={() => { if (label === 'Add link' && linkPopoverOpen) setLinkPopoverOpen(false); else run(); }}><Icon size={18} strokeWidth={2}/></button>)}
    </div>
    <EditorContent editor={editor} />
    <span className="sr-only">Basic formatting: bold, italic, underline, bulleted lists, and links.</span>
    {linkPopoverOpen && <div ref={linkPopoverRef} className="absolute top-11 z-[90] grid w-[min(240px,calc(100%_-_16px),calc(100vw_-_24px))] max-w-[calc(100vw_-_24px)] gap-1.5 rounded-[11px] border border-[#e1e6e3] bg-surface p-2 shadow-[0_6px_18px_rgba(19,35,27,0.13)] before:absolute before:-top-[5px] before:left-[18px] before:size-2 before:rotate-45 before:border-t before:border-l before:border-[#e1e6e3] before:bg-surface before:content-[''] max-sm:top-[42px] max-sm:w-[min(220px,calc(100%_-_16px),calc(100vw_-_24px))] max-sm:p-[7px]" style={{ left: linkPopoverLeft }} role="group" aria-label="Add a link" onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addLink(); } }}>
      <label className="sr-only" htmlFor={`${id}-link-url`}>URL</label>
      <Input ref={linkUrlInputRef} id={`${id}-link-url`} className="!h-[34px] !min-h-[34px] !w-full !rounded-[7px] !border !border-[#dce2de] !bg-surface !px-[9px] !text-[13px] !leading-[1.35] !text-[#17191a] placeholder:!text-[#626a65] focus-visible:!border-display-strong focus-visible:!outline-none focus-visible:!shadow-none max-sm:!h-8 max-sm:!min-h-8" value={linkUrl} onChange={(event) => { setLinkUrl(event.target.value); setLinkError(''); }} placeholder="Enter URL" inputMode="url" autoComplete="url" maxLength={2048}/>
      <label className="sr-only" htmlFor={`${id}-link-text`}>Link text</label>
      <Input id={`${id}-link-text`} className="!h-[34px] !min-h-[34px] !w-full !rounded-[7px] !border !border-[#dce2de] !bg-surface !px-[9px] !text-[13px] !leading-[1.35] !text-[#17191a] placeholder:!text-[#626a65] focus-visible:!border-display-strong focus-visible:!outline-none focus-visible:!shadow-none max-sm:!h-8 max-sm:!min-h-8" value={linkText} onChange={(event) => { setLinkText(event.target.value); setLinkError(''); }} placeholder="Link text" maxLength={200}/>
      <small className="text-[11px] leading-[1.4] text-[#626a65]">Use a full web address or email link.</small>
      {linkError && <p className="m-0 text-[13px] text-[#b42318]" role="alert">{linkError}</p>}
      <footer className="mt-0.5 flex justify-end gap-1.5 [&_button]:!min-h-[30px] [&_button]:!rounded-[7px] [&_button]:!px-[9px] [&_button]:!text-xs [&_button]:!leading-[1.2] [&_button]:!shadow-none"><Button variant="secondary" onClick={() => setLinkPopoverOpen(false)}>Cancel</Button><Button type="button" onClick={addLink}>Add link</Button></footer>
    </div>}
  </div>;
}
