// Plain module (no 'use client'): read by the server-rendered archive page.

export const VIEW_STORAGE_KEY = 'outside-observations-archive-view';

/**
 * Runs inline before the archive renders, on a full page load: the server
 * always renders the images view, so for visitors who picked List it marks
 * <html data-archive-view="list"> and the CSS hides that images grid until
 * the list takes over (archive-page.module.css). Without it, the images
 * flashed first, under a header showing "Images" as selected.
 * writeArchiveViewToStorage keeps the attribute in step afterwards.
 */
export const ARCHIVE_VIEW_BOOT_SCRIPT = `try{var v=localStorage.getItem(${JSON.stringify(VIEW_STORAGE_KEY)});document.documentElement.dataset.archiveView=v==='list'?'list':'images'}catch(e){}`;
