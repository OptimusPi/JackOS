/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useRef, useEffect } from 'react';
import { MousePointer2, PenLine, Play, Mail, Presentation, Folder, Loader2, FileText, Image as ImageIcon, Gamepad2, Eraser, RotateCcw } from 'lucide-react';
import { AppId, DesktopItem, Stroke, Email } from './types';
import { HomeScreen } from './components/apps/HomeScreen';
import { MailApp } from './components/apps/MailApp';
import { SlidesApp } from './components/apps/SlidesApp';
import { SnakeGame } from './components/apps/SnakeGame';
import { FolderView } from './components/apps/FolderView';
import { DraggableWindow } from './components/DraggableWindow';
import { InkLayer } from './components/InkLayer';
import { analyzeInk, summarizeText, generateWallpaper } from './lib/gemini';
import { NotepadApp } from './components/apps/NotepadApp';
import { JamlSearcher } from './components/apps/JamlSearcher';
import { AttributionBanner, BalatroBackdrop } from './components/balatro-ui';

const WeeJokerApp: React.FC = () => (
    <div className="h-full w-full bg-white">
        <iframe 
            src="https://www.weejoker.app/" 
            className="w-full h-full border-none" 
            title="Wee Joker"
        />
    </div>
);

const INITIAL_DESKTOP_ITEMS: DesktopItem[] = [
    { id: 'weej', name: 'Wee Joker', type: 'app', icon: Gamepad2, appId: 'wee-joker', bgColor: 'bg-green-500' },
    { id: 'jamls', name: 'JAML Search', type: 'app', icon: Play, appId: 'jaml-searcher', bgColor: 'bg-red-500' },
    { id: 'mail', name: 'Mail', type: 'app', icon: Mail, appId: 'mail', bgColor: 'bg-gradient-to-br from-blue-400 to-blue-700' },
    { id: 'slides', name: 'Slides', type: 'app', icon: Presentation, appId: 'slides', bgColor: 'bg-gradient-to-br from-orange-400 to-orange-700' },
    { id: 'snake', name: 'Game', type: 'app', icon: Gamepad2, appId: 'snake', bgColor: 'bg-gradient-to-br from-emerald-500 to-emerald-800' },
    { 
        id: 'how_to_use', 
        name: 'how_to_use.txt', 
        type: 'app', 
        icon: FileText, 
        appId: 'notepad', 
        bgColor: 'bg-gradient-to-br from-pink-500 to-pink-700',
        notepadInitialContent: `GEMINI INK - GESTURE GUIDE

Navigate your computer using natural hand-drawn sketches.

GLOBAL / DESKTOP
----------------
1. Delete Item: 
   Draw an "X" or a cross over any app icon or folder to delete it.

2. Explode Folder: 
   Draw outward pointing arrows coming out of a folder to "explode" it and reveal its contents on the desktop.

3. Get Info / Summarize: 
   Draw a question mark "?" over an item.
   - If it's a folder, it lists contents.
   - If it's a text file, it reads and summarizes the text.

4. Generate Wallpaper: 
   Draw a sketch on the empty background (mountains, flowers, abstract shapes) to generate a new AI wallpaper based on your drawing.

MAIL APP
--------
1. Delete Email: 
   Draw a horizontal line (cross-through) or an "X" over an email row.

2. Summarize Email: 
   Draw a question mark "?" over an email row or highlight it to get a one-sentence summary of the email body.

TIPS
----
- Ensure your ink contrasts with the background.
- Distinct shapes work best.`
    },
    { 
        id: 'notes', 
        name: 'notes.txt', 
        type: 'app', 
        icon: FileText, 
        appId: 'notepad', 
        bgColor: 'bg-gradient-to-br from-zinc-400 to-zinc-600',
        notepadInitialContent: `TODO LIST:
- Buy milk, eggs, and bread
- Call mom on weekend
- Finish Gemini Ink demo
- Schedule dentist appointment
- Water the plants

RANDOM THOUGHTS:
The universe is vast and full of mysteries. 
Why do cats purr? 
Is time travel possible?`
    },
    { 
        id: 'project_specs', 
        name: 'novel.txt', 
        type: 'app', 
        icon: FileText, 
        appId: 'notepad', 
        bgColor: 'bg-gradient-to-br from-indigo-400 to-indigo-600',
        notepadInitialContent: `THE BOND

Elara lived in a small cottage at the edge of the Whispering Woods, a place where the trees murmured secrets to those willing to listen. Her only companion was Barnaby, a scruffy terrier mix with one ear that stood at attention and another that flopped lazily over his brow. 

They were a pair, Elara and Barnaby. Where she went, he trotted behind, his nails clicking a familiar rhythm on the cobblestones of the village or sinking silently into the moss of the forest floor. He was her shadow, her confidant, and her anchor in a world that often felt too large and too loud.

One bitter winter evening, a storm rolled in, fierce and howling. The wind rattled the windowpanes like an angry spirit demanding entry. Elara sat by the hearth, knitting a scarf, while Barnaby dozed at her feet, chasing dream-rabbits with twitching paws. Suddenly, the power cut, plunging the cottage into darkness.

Barnaby was up in an instant. He didn't whine. He simply pressed his warm flank against Elara's leg, a sturdy, living presence in the void. He guided her, step by step, to the kitchen where the candles were kept, his low woof signaling obstacles she couldn't see. 

As they sat together by candlelight, the storm raging outside, Elara buried her face in his fur. He smelled of pine needles and rain. "You're a good boy, Barnaby," she whispered. He licked her hand, a rough, wet sandpaper kiss that said, clearer than any words, "I am here. We are safe."

Years passed, and Barnaby's muzzle turned gray. His walks became slower, his naps longer. But the look in his eyes—that adoration, that absolute, unwavering trust—never dimmed. And when the day came that he could no longer stand, Elara sat with him on the floor, holding his paw as he drifted away. 

The cottage felt empty afterwards, the silence deafening. But sometimes, when the wind blew through the Whispering Woods, Elara could swear she heard the click-click-click of nails on the floorboards, and felt a phantom warmth against her leg, reminding her that love, once given, never truly leaves.`
    },
    { id: 'docs', name: 'Documents', type: 'folder', icon: Folder, bgColor: 'bg-gradient-to-br from-sky-400 to-sky-700', contents: [
        { id: 'doc1', name: 'Report.docx', type: 'app', icon: FileText, bgColor: 'bg-gradient-to-br from-blue-500 to-blue-700' },
        { id: 'img1', name: 'Vacation.png', type: 'app', icon: ImageIcon, bgColor: 'bg-gradient-to-br from-purple-500 to-purple-700' }
    ] },
    { id: 'projects', name: 'Projects', type: 'folder', icon: Folder, bgColor: 'bg-gradient-to-br from-indigo-400 to-indigo-700', contents: [
        { id: 'p1', name: 'Gemini_Demo.ts', type: 'app', icon: FileText, bgColor: 'bg-gradient-to-br from-cyan-500 to-cyan-700' }
    ]}
];

const INITIAL_EMAILS: Email[] = [
    { id: 1, from: 'Thoms M.', subject: 'Project Deadline Updated!', preview: 'We need to push the launch date by two weeks due to...', body: 'Hi Team,\n\nWe need to push the launch date by two weeks due to pending QA approvals. Please update your roadmaps accordingly.\n\nThanks,\nBoss', time: '10:45 AM', unread: true },
    { id: 2, from: 'HR Department', subject: 'Annual Leave Policy', preview: 'Please review the attached changes to our annual leave policy...', body: 'Dear Employees,\n\nPlease review the attached changes to our annual leave policy effective next month. The main change concerns rollover days.\n\nRegards,\nHR', time: 'Yesterday', unread: false },
    { id: 3, from: 'Newsletter', subject: 'Tech Trends 2024', preview: 'Top 10 AI trends you need to watch out for this year...', body: 'Welcome to this week\'s newsletter! Here are the Top 10 AI trends:\n1. Multimodal Models\n2. Agentic AI\n3. ... [Click to read more]', time: 'Yesterday', unread: false },
    { id: 4, from: 'Jane', subject: 'Dinner on Sunday?', preview: 'Are you still coming over for dinner this weekend? Let me know...', body: 'Hi honey,\n\nAre you still coming over for dinner this weekend? Dad is making his famous lasagna. Let me know if you can make it!\n\nLove,\nMom', time: 'Oct 5', unread: false },
    { id: 5, from: 'Service Alert', subject: 'Downtime Scheduled', preview: 'Maintenance window scheduled for this Saturday 2AM-4AM EST...', body: 'System Notice:\n\nMaintenance window scheduled for this Saturday 2AM-4AM EST. All services will be unavailable during this time.', time: 'Oct 4', unread: true },
    { id: 6, from: 'Online Store', subject: 'Your order has shipped!', preview: 'Good news! Your recent order #123456789 has been shipped...', body: 'Hi there,\n\nYour order #123456789 has shipped via Ground Delivery. It should arrive by Friday.\n\nTrack your package: [Link]', time: 'Oct 3', unread: false },
    { id: 7, from: 'Bank', subject: 'Statement Available', preview: 'Your electronic statement for September is now available...', body: 'Dear Customer,\n\nYour Sep 2023 statement is available online. Log in to view it securely.', time: 'Oct 1', unread: false },
    { id: 8, from: 'Streaming Service', subject: 'New Arrivals this Month', preview: 'Check out what\'s new: The Galactic Saga, Mystery Manor...', body: 'Ready for the weekend? Here are the hottest new shows and movies added this month!', time: 'Sep 28', unread: false },
    { id: 9, from: 'Recruiter', subject: 'Job Opportunity - Senior Dev', preview: 'I came across your profile and thought you might be a good fit...', body: 'Hello,\n\nI\'m recruiting for a Senior Developer role at a fast-growing startup. Are you open to new opportunities?', time: 'Sep 25', unread: false },
    { id: 10, from: 'Gym', subject: 'Membership Renewal', preview: 'Your annual membership is due for renewal next month...', body: 'Hi Member,\n\nJust a friendly reminder that your membership expires in 30 days. Renew now to lock in current rates!', time: 'Sep 20', unread: false },
    { id: 11, from: 'Utility Co', subject: 'Bill is Ready', preview: 'Your electric bill for August is $145.32...', body: 'Your bill is ready to view and pay. Total amount due: $145.32. Due date: Oct 15.', time: 'Sep 15', unread: false },
    { id: 12, from: 'Travel Agent', subject: 'Flight Confirmation: NYC to LON', preview: 'Booking Ref: ABCDEF. See attached itinerary...', body: 'Thank you for booking with us. Your flight to London is confirmed. Please find your e-tickets attached.', time: 'Sep 10', unread: false },
    { id: 13, from: 'Team Lead', subject: 'Code Review Reminder', preview: 'Please review PR #456 before EOD today...', body: 'Hey,\n\nCan you review PR #456 when you get a chance? We need to merge it before the release window.', time: 'Sep 9', unread: false },
    { id: 14, from: 'Security', subject: 'Password Expiry Notice', preview: 'Your corporate account password will expire in 5 days...', body: 'Automated Notice:\n\nYour password will expire in 5 days. Please change it via the self-service portal to avoid being locked out.', time: 'Sep 5', unread: false },
    { id: 15, from: 'Coffee Shop', subject: 'Free Birthday Drink!', preview: 'Happy Birthday month! Come in for a free drink on us...', body: 'Happy Birthday! Pop in anytime this month and show this email for a free tall beverage of your choice.', time: 'Sep 1', unread: false },
];

interface OpenWindow {
    id: string;
    item: DesktopItem;
    zIndex: number;
    pos: { x: number, y: number };
    size?: { width: number, height: number };
}

function getResponsiveWindowBounds(
    appId: AppId | undefined,
    stackIndex: number
): { pos: { x: number; y: number }; size: { width: number; height: number } } {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const isMobile = vw < 768;

    // Comfortable default caps (never overly wide on desktop or overflowing on mobile)
    let targetW = 540;
    let targetH = 460;
    if (appId === 'mail') { targetW = 680; targetH = 540; }
    else if (appId === 'slides') { targetW = 680; targetH = 500; }
    else if (appId === 'snake') { targetW = 440; targetH = 500; }
    else if (appId === 'notepad') { targetW = 420; targetH = 480; }
    else if (appId === 'jaml-searcher') { targetW = 860; targetH = 620; }
    else if (appId === 'wee-joker') { targetW = 460; targetH = 680; }

    const maxW = Math.max(280, vw - 16);
    const maxH = Math.max(260, vh - 160);
    const width = isMobile ? maxW : Math.min(targetW, maxW);
    const height = isMobile ? maxH : Math.min(targetH, maxH);

    if (isMobile) {
        return { pos: { x: 8, y: 8 }, size: { width, height } };
    }

    const offset = (stackIndex % 5) * 24;
    const x = Math.min(Math.max(16, Math.round((vw - width) / 2) + offset - 24), Math.max(16, vw - width - 16));
    const y = Math.min(Math.max(16, 24 + offset), Math.max(16, vh - height - 104));
    return { pos: { x, y }, size: { width, height } };
}

export const App: React.FC = () => {
    const [openWindows, setOpenWindows] = useState<OpenWindow[]>(() => {
        const jamlItem = INITIAL_DESKTOP_ITEMS.find(i => i.appId === 'jaml-searcher');
        if (!jamlItem) return [];
        const bounds = getResponsiveWindowBounds('jaml-searcher', 0);
        return [{
            id: jamlItem.id,
            item: jamlItem,
            zIndex: 100,
            pos: bounds.pos,
            size: bounds.size,
        }];
    });
    const [fullScreenSeedfinder, setFullScreenSeedfinder] = useState<boolean>(true);
    const [focusedId, setFocusedId] = useState<string | null>('jamls');
    const [nextZIndex, setNextZIndex] = useState(101);
    const [inkMode, setInkMode] = useState(false);
    const [strokes, setStrokes] = useState<Stroke[]>([]);
    const [desktopItems, setDesktopItems] = useState<(DesktopItem | null)[]>(INITIAL_DESKTOP_ITEMS);
    const [emails, setEmails] = useState<Email[]>(INITIAL_EMAILS);
    const [isProcessing, setIsProcessing] = useState(false);
    const [toast, setToast] = useState<{ title?: string; message: React.ReactNode } | null>(null);
    const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
    const [clockNow, setClockNow] = useState(() => new Date());
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
        const id = window.setInterval(() => setClockNow(new Date()), 30_000);
        return () => window.clearInterval(id);
    }, []);

    const showToast = (message: React.ReactNode, title?: string, autoDismiss: boolean = true) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setToast({ message, title });
        if (autoDismiss) {
            timeoutRef.current = window.setTimeout(() => {
                setToast(null);
                timeoutRef.current = null;
            }, 6000);
        }
    };

    const handleLaunch = (item: DesktopItem) => {
        if (inkMode) return;
        
        if (openWindows.find(w => w.id === item.id)) {
            focusWindow(item.id);
            return;
        }

        const bounds = getResponsiveWindowBounds(item.appId, openWindows.length);

        setOpenWindows(prev => [...prev, {
            id: item.id,
            item: item,
            zIndex: nextZIndex,
            pos: bounds.pos,
            size: bounds.size
        }]);
        setNextZIndex(prev => prev + 1);
        setFocusedId(item.id);
    };

    const closeWindow = (id: string) => {
        setOpenWindows(prev => prev.filter(w => w.id !== id));
        if (focusedId === id) setFocusedId(null);
    };

    const focusWindow = (id: string | null) => {
        if (id === null) {
            setFocusedId(null);
            return;
        }
        setFocusedId(id);
        setOpenWindows(prev => prev.map(w => w.id === id ? { ...w, zIndex: nextZIndex } : w));
        setNextZIndex(prev => prev + 1);
    };

    const deleteItemRecursively = (items: (DesktopItem | null)[], nameToDelete: string, isRoot: boolean = true): { newItems: (DesktopItem | null)[], deleted: boolean } => {
        let deleted = false;
        
        const mappedItems = items.map(item => {
            if (!item) return null; // Propagate existing gaps

            if (item.name.toLowerCase().includes(nameToDelete)) {
                deleted = true;
                // If root, return null to "lock" the grid gap. 
                // If not root, return undefined to mark for filtering (standard OS folder behavior).
                return isRoot ? null : undefined; 
            }
            
            if (item.type === 'folder' && item.contents) {
                // Recurse, passing isRoot=false to enable standard shifting inside folders.
                // We cast contents to (DesktopItem | null)[] to satisfy the recursive call type, 
                // though standard folders currently don't have nulls.
                const result = deleteItemRecursively(item.contents as (DesktopItem | null)[], nameToDelete, false);
                if (result.deleted) deleted = true;
                
                // Filter out any 'undefined' returned from non-root recursive calls to maintain contiguous lists in folders.
                const newContents = result.newItems.filter((i): i is DesktopItem => i !== null && i !== undefined);
                return { ...item, contents: newContents };
            }
            return item;
        });

        // If we are not at root, we need to actually remove the items we marked with 'undefined'.
        // At root, we keep 'null's to lock the grid.
        const finalItems = isRoot ? mappedItems : mappedItems.filter(i => i !== undefined);

        return { newItems: finalItems as (DesktopItem | null)[], deleted };
    };

    const findItemByName = (items: (DesktopItem | null)[], name: string): DesktopItem | undefined => {
        for (const item of items) {
            if (!item) continue;
            if (item.name.toLowerCase().includes(name.toLowerCase())) {
                return item;
            }
            if (item.type === 'folder' && item.contents) {
                const found = findItemByName(item.contents, name);
                if (found) return found;
            }
        }
        return undefined;
    };

    const findEmailInList = (emailList: Email[], subjectQuery?: string, senderQuery?: string) => {
         const sQuery = subjectQuery?.toLowerCase() || '';
         const fQuery = senderQuery?.toLowerCase() || '';
         
         return emailList.find(e => {
             const subjectMatch = sQuery && e.subject.toLowerCase().includes(sQuery);
             const senderMatch = fQuery && e.from.toLowerCase().includes(fQuery);
             if (sQuery && fQuery) return subjectMatch && senderMatch;
             return subjectMatch || senderMatch;
         });
    };

    const getSketchImage = (currentStrokes: Stroke[]) => {
        const canvas = document.createElement('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        // Fill black background for high contrast input to the model
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw white strokes
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        currentStrokes.forEach(stroke => {
            if (stroke.length < 2) return;
            ctx.beginPath();
            ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let i = 1; i < stroke.length; i++) {
                ctx.lineTo(stroke[i].x, stroke[i].y);
            }
            ctx.stroke();
        });
        
        return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    };

    const executeInkAction = async () => {
        if (strokes.length === 0) {
            showToast("Draw something first!", undefined, true);
            return;
        }

        setIsProcessing(true);
        try {
            if (typeof html2canvas === 'undefined') {
                await new Promise<void>((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
                    s.onload = () => resolve();
                    s.onerror = () => reject(new Error('Failed to load html2canvas'));
                    document.head.appendChild(s);
                });
            }
            const canvas = await html2canvas(document.body, {
                 ignoreElements: (element) => element.id === 'control-bar',
                 logging: false,
                 useCORS: true,
                 scale: 1 
            });
            const base64Image = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];

            let inkContext: 'desktop' | 'mail' = 'desktop';

            if (focusedId) {
                const focusedWindow = openWindows.find(w => w.id === focusedId);
                if (focusedWindow?.item.appId === 'mail') {
                    inkContext = 'mail';
                }
            }

            const functionCalls = await analyzeInk(base64Image, inkContext);

            if (functionCalls && functionCalls.length > 0) {
                let actionTaken = false;
                let workingDesktopItems = [...desktopItems];
                let workingEmails = [...emails];
                let desktopItemsChanged = false;
                let emailsChanged = false;
                let messages: React.ReactNode[] = [];
                let isSummary = false;

                for (const call of functionCalls) {
                    console.log('Tool call:', call.name, call.args);
                    const args = call.args as any;

                    if (call.name === 'delete_item' && args.itemName) {
                        const itemName = args.itemName.toLowerCase();
                        const { newItems, deleted } = deleteItemRecursively(workingDesktopItems, itemName, true);
                        if (deleted) {
                            workingDesktopItems = newItems;
                            desktopItemsChanged = true;
                            messages.push(<div key={`del-${args.itemName}`}>Deleted {args.itemName}</div>);
                            actionTaken = true;
                        }
                    } else if (call.name === 'explode_folder' && args.folderName) {
                        const folderName = args.folderName.toLowerCase();
                        const folder = findItemByName(workingDesktopItems, folderName);

                        if (folder && folder.type === 'folder' && folder.contents) {
                            workingDesktopItems = workingDesktopItems.filter(i => i?.id !== folder.id);
                            workingDesktopItems.push(...folder.contents);
                            desktopItemsChanged = true;
                            messages.push(<div key={`exp-${folder.id}`}>Exploded {folder.name}</div>);
                            actionTaken = true;
                        }
                    } else if (call.name === 'explain_item' && args.itemName) {
                        const item = findItemByName(workingDesktopItems, args.itemName);
                        if (item) {
                            if (item.type === 'folder') {
                                const contentCount = item.contents?.length || 0;
                                const contentNames = item.contents?.map(i => i.name).join(', ') || 'nothing';
                                messages.push(
                                    <div key={`expl-${item.id}`}>
                                        <span className="font-extrabold text-white text-3xl underline decoration-sky-500/50">{item.name}</span> contains {contentCount} items: {contentNames}.
                                    </div>
                                );
                                isSummary = true;
                            } else if (item.notepadInitialContent) {
                                showToast(`Reading ${item.name}...`, undefined, true);
                                try {
                                    const summaryText = await summarizeText(
                                        `Summarize this in one sentence: ${item.notepadInitialContent}`
                                    );
                                    messages.push(
                                        <div key={`expl-${item.id}`}>
                                            <span className="font-extrabold text-white text-3xl underline decoration-sky-500/50">{item.name}</span>: {summaryText}
                                        </div>
                                    );
                                    isSummary = true;
                                } catch (e) {
                                    console.error("Summary failed", e);
                                    messages.push(<div key={`err-${item.id}`}>Could not read {item.name}.</div>);
                                }
                            } else {
                                 messages.push(<div key={`expl-${item.id}`}>{item.name} is an application.</div>);
                            }
                            actionTaken = true;
                        }
                    } else if (call.name === 'change_background') {
                        showToast("Dreaming up new wallpaper...", undefined, true);
                        const sketchBase64 = getSketchImage(strokes);
                        if (sketchBase64) {
                             try {
                                 const generatedUrl = await generateWallpaper(
                                     sketchBase64,
                                     args.sketch_description
                                 );
                                 if (generatedUrl) {
                                     setWallpaperUrl(generatedUrl);
                                     messages.push(<div key="wp-ok">Wallpaper updated!</div>);
                                     actionTaken = true;
                                 }
                                 if (!actionTaken) messages.push(<div key="wp-fail">Failed to generate wallpaper.</div>);

                             } catch (err) {
                                 console.error("Wallpaper generation error", err);
                                 messages.push(<div key="wp-err">Error generating wallpaper.</div>);
                             }
                        }
                    } 
                    else if (call.name === 'delete_email' && (args.subject_text || args.sender_text)) {
                         const emailToDelete = findEmailInList(workingEmails, args.subject_text, args.sender_text);
                         if (emailToDelete) {
                             workingEmails = workingEmails.filter(e => e.id !== emailToDelete.id);
                             emailsChanged = true;
                             messages.push(<div key={`del-mail-${emailToDelete.id}`}>Deleted email from {emailToDelete.from}</div>);
                             actionTaken = true;
                         }
                    } else if (call.name === 'summarize_email' && (args.subject_text || args.sender_text)) {
                        const emailToSummarize = findEmailInList(workingEmails, args.subject_text, args.sender_text);
                        if (emailToSummarize) {
                            showToast(`Summarizing email from ${emailToSummarize.from}...`, undefined, true);
                            try {
                                const summaryText = await summarizeText(`Summarize the body of this email in one concise sentence.
From: ${emailToSummarize.from}
Subject: ${emailToSummarize.subject}
Body: ${emailToSummarize.body}`);
                                messages.push(
                                    <div key={`sum-mail-${emailToSummarize.id}`}>
                                        <span className="font-extrabold text-white text-3xl underline decoration-sky-500/50">Summary ({emailToSummarize.from})</span>: {summaryText}
                                    </div>
                                );
                                actionTaken = true;
                                isSummary = true;
                            } catch (e) {
                                console.error("Email summary failed", e);
                                messages.push(<div key={`sum-err-${emailToSummarize.id}`}>Could not summarize email from {emailToSummarize.from}.</div>);
                            }
                        }
                    }
                }

                if (desktopItemsChanged) {
                    setDesktopItems(workingDesktopItems);
                    setOpenWindows(prev => prev.filter(w => findItemByName(workingDesktopItems, w.item.name)));
                }
                if (emailsChanged) {
                    setEmails(workingEmails);
                }

                if (messages.length > 0) {
                    // Result toast - Persistent (autoDismiss=false)
                    showToast(<div className="flex flex-col gap-3">{messages}</div>, isSummary ? "Summary" : undefined, false);
                } else if (!actionTaken) {
                     showToast("Action not matched to any item.", undefined, true);
                }

            } else {
                 showToast("No action recognized.", undefined, true);
            }

        } catch (e) {
            console.error("Gemini Error:", e);
            showToast("Error processing.", undefined, true);
        } finally {
            setIsProcessing(false);
            setStrokes([]);
        }
    };

    const buttonBaseClasses = "relative overflow-hidden p-3.5 rounded-full transition-all duration-200 active:translate-y-[1px] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#f5b841] focus-visible:outline-offset-2";
    const glossOverlay = <div className="absolute inset-0 bg-[radial-gradient(at_top_left,_rgba(255,255,255,0.22)_0%,_transparent_58%)] pointer-events-none" />;

    // Reduced icon size (34 -> 28)
    const ICON_SIZE = 28;

    const handleGlobalPointerDown = (e: React.PointerEvent) => {
        if (toast) {
            const target = e.target as HTMLElement;
            if (!target.closest('.toast-card')) {
                setToast(null);
                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                    timeoutRef.current = null;
                }
            }
        }
    };

    return (
        fullScreenSeedfinder ? (
            <div className="h-full w-full overflow-hidden bg-[#182426]">
                <JamlSearcher
                    isFullscreen
                    onToggleDesktop={() => setFullScreenSeedfinder(false)}
                    onOpenWeeJoker={() => {
                        setFullScreenSeedfinder(false);
                        const weeItem = INITIAL_DESKTOP_ITEMS.find(i => i.appId === 'wee-joker');
                        if (weeItem) handleLaunch(weeItem);
                    }}
                />
            </div>
        ) : (
        <div 
            className="h-full w-full bg-[#182426] text-white font-sans overflow-hidden relative" 
            onPointerDownCapture={handleGlobalPointerDown}
        >
            {/* Floating Control Dock */}
            <div
                id="control-bar"
                className="fixed bottom-14 sm:bottom-11 left-1/2 -translate-x-1/2 flex flex-row items-center justify-center gap-0 px-3 py-2.5 balatro-dock z-[3000]"
            >
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => setInkMode(false)}
                        className={`${buttonBaseClasses} border-2 ${!inkMode ? 'bg-[#0093ff] border-[#d9e0ea] text-white shadow-[0_3px_0_#0068b8]' : 'bg-[#36494d] border-[#8fa0a5] text-[#d4dde0] hover:text-white hover:brightness-110'}`}
                        title="Cursor Mode"
                        aria-label="Cursor Mode"
                    >
                        {glossOverlay}
                        <MousePointer2 size={ICON_SIZE} className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />
                    </button>
                    
                    <button
                        onClick={() => setInkMode(true)}
                        className={`${buttonBaseClasses} border-2 ${inkMode ? 'bg-[#ff4c40] border-[#d9e0ea] text-white shadow-[0_3px_0_#b8352e]' : 'bg-[#36494d] border-[#8fa0a5] text-[#d4dde0] hover:text-white hover:brightness-110'}`}
                        title="Ink Mode"
                        aria-label="Ink Mode"
                    >
                        {glossOverlay}
                        <PenLine size={ICON_SIZE} className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />
                    </button>

                    {wallpaperUrl && (
                        <button
                            onClick={() => setWallpaperUrl(null)}
                            className={`${buttonBaseClasses} border-2 bg-[#36494d] border-[#8fa0a5] text-[#f5b841] hover:text-white hover:brightness-110`}
                            title="Reset Wallpaper to Balatro Shader"
                            aria-label="Reset Wallpaper"
                        >
                            {glossOverlay}
                            <RotateCcw size={ICON_SIZE} className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />
                        </button>
                    )}
                </div>
                
                <div className={`h-9 w-px bg-white/20 transition-all duration-400 ease-out ${inkMode ? 'mx-3 opacity-100' : 'mx-0 w-0 opacity-0'}`} />

                <div className={`flex items-center gap-2.5 transition-all duration-400 ease-out overflow-hidden ${inkMode ? 'max-w-[220px] opacity-100' : 'max-w-0 opacity-0'}`}>
                     <button
                        onClick={executeInkAction}
                        disabled={isProcessing || strokes.length === 0}
                        className={`${buttonBaseClasses} border-2 ${isProcessing ? 'bg-[#4f6367] border-[#8fa0a5] text-white cursor-wait' : strokes.length > 0 ? 'bg-[#4bc292] border-[#d9e0ea] text-white shadow-[0_3px_0_#2b825f]' : 'bg-[#36494d] border-[#8fa0a5] text-[#7f9195] cursor-not-allowed opacity-70'}`}
                        title="Execute Ink Action"
                        aria-label="Execute Ink Action"
                    >
                        {glossOverlay}
                        {isProcessing ? <Loader2 size={ICON_SIZE} className="animate-spin relative z-10" /> : <Play size={ICON_SIZE} fill="currentColor" className={`relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] ${strokes.length > 0 ? "ml-0.5" : ""}`} />}
                    </button>
                    
                    <button
                        onClick={() => setStrokes([])}
                        disabled={strokes.length === 0}
                        className={`${buttonBaseClasses} border-2 ${strokes.length > 0 ? 'bg-[#36494d] border-[#8fa0a5] text-[#f5b841] hover:text-[#fe5f55] hover:brightness-110' : 'bg-[#36494d] border-[#8fa0a5] text-[#7f9195] cursor-not-allowed opacity-60'}`}
                        title="Clear Ink"
                        aria-label="Clear Ink"
                    >
                        {glossOverlay}
                        <Eraser size={ICON_SIZE} className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]" />
                    </button>
                </div>
            </div>

            {/* Desktop Area with Dynamic Background */}
            <div 
                className="h-full w-full relative overflow-hidden bg-[#182426] transition-all duration-1000 ease-in-out crt"
            >
                <BalatroBackdrop preset="menu" />
                {wallpaperUrl && (
                    <img
                        src={wallpaperUrl}
                        alt="Generated desktop wallpaper"
                        referrerPolicy="no-referrer"
                        className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover"
                    />
                )}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] desktop-vignette" />

                <div className="pointer-events-none absolute top-4 left-4 z-[3] flex items-center gap-2 rounded-[10px] border-2 border-white/15 bg-[#182426]/45 px-3 py-1.5 shadow-[0_3px_0_rgba(0,0,0,0.35)] backdrop-blur-sm">
                    <span className="text-[20px] leading-none tracking-wide text-white [text-shadow:1px_1px_0_rgba(0,0,0,0.9)]">
                        Jimbo<span className="text-[#fe5f55]">OS</span>
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#b7c7ca]">Desktop</span>
                </div>

                <div className="pointer-events-none absolute top-4 right-4 z-[3] hidden sm:flex items-center gap-2.5 rounded-[10px] border-2 border-white/15 bg-[#182426]/45 px-3 py-1.5 shadow-[0_3px_0_rgba(0,0,0,0.35)] backdrop-blur-sm">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4bc292] opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4bc292]" />
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#b7c7ca]">Motely online</span>
                    <span className="text-[13px] tabular-nums text-[#f5b841]">
                        {clockNow.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                
                {/* Background Home Screen (Clicking it focuses desktop) */}
                <div className="relative z-[2] h-full w-full pb-28 pt-2" onMouseDown={() => focusWindow(null)}>
                     <HomeScreen
                        items={desktopItems}
                        onLaunch={handleLaunch}
                        openIds={openWindows.map((w) => w.id)}
                     />
                </div>

                {/* Windows */}
                {openWindows.map(win => {
                    let content = null;
                    if (win.item.type === 'folder') content = <FolderView folder={win.item} />;
                    else if (win.item.appId === 'mail') content = <MailApp emails={emails} />;
                    else if (win.item.appId === 'slides') content = <SlidesApp />;
                    else if (win.item.appId === 'snake') content = <SnakeGame />;
                    else if (win.item.appId === 'notepad') content = <NotepadApp initialContent={win.item.notepadInitialContent} />;
                    else if (win.item.appId === 'jaml-searcher') content = (
                        <JamlSearcher
                            isFullscreen={false}
                            onToggleDesktop={() => setFullScreenSeedfinder(true)}
                            onOpenWeeJoker={() => {
                                const weeItem = INITIAL_DESKTOP_ITEMS.find(i => i.appId === 'wee-joker');
                                if (weeItem) handleLaunch(weeItem);
                            }}
                        />
                    );
                    else if (win.item.appId === 'wee-joker') content = <WeeJokerApp />;

                    return (
                        <DraggableWindow
                            key={win.id}
                            id={win.id}
                            title={win.item.name}
                            icon={win.item.icon}
                            initialPos={win.pos}
                            initialSize={win.size}
                            zIndex={win.zIndex}
                            isActive={focusedId === win.id}
                            onClose={() => closeWindow(win.id)}
                            onFocus={() => focusWindow(win.id)}
                        >
                            {content}
                        </DraggableWindow>
                    );
                })}

                <InkLayer active={inkMode} strokes={strokes} setStrokes={setStrokes} isProcessing={isProcessing} />

                {toast && (
                    <div
                        className={`toast-card absolute bottom-32 left-1/2 -translate-x-1/2 z-[9999] pointer-events-auto flex flex-col gap-2 rounded-[12px] border-[3px] border-[#b9c2d2] border-b-[#6f7987] bg-[#223033]/96 px-5 sm:px-6 py-4 shadow-[0_8px_0_rgba(0,0,0,0.45),0_20px_36px_rgba(0,0,0,0.45)] backdrop-blur-md animate-in slide-in-from-bottom-8 fade-in duration-250 ${toast.title === 'Summary' ? 'w-[min(42rem,92vw)]' : 'w-[min(34rem,92vw)]'}`}
                    >
                        {toast.title ? (
                            <>
                                <div className="flex items-center gap-3 border-b-2 border-white/10 pb-2.5 mb-0.5">
                                    <span className="relative flex h-3.5 w-3.5 flex-shrink-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#009dff] opacity-60"></span>
                                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#009dff] border border-white/30"></span>
                                    </span>
                                    <h3 className={`${toast.title === 'Summary' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'} text-[#f5b841] tracking-wide [text-shadow:1px_1px_0_rgba(0,0,0,0.85)]`}>{toast.title}</h3>
                                </div>
                                <div className={`text-[#e8eff0] leading-relaxed whitespace-pre-wrap ${toast.title === 'Summary' ? 'text-base sm:text-lg' : 'text-sm sm:text-base'}`}>
                                    {toast.message}
                                </div>
                            </>
                        ) : (
                            <div className="flex items-start gap-3.5">
                                <span className="relative flex h-4 w-4 mt-0.5 flex-shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4bc292] opacity-55"></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4 bg-[#4bc292] border border-white/30"></span>
                                </span>
                                <span className="leading-relaxed flex-1 text-[15px] sm:text-base text-[#e8eff0] whitespace-pre-wrap [text-shadow:1px_1px_0_rgba(0,0,0,0.35)]">{toast.message}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <div className="fixed bottom-0 inset-x-0 z-[2500]">
                <AttributionBanner />
            </div>
        </div>
        )
    );
};