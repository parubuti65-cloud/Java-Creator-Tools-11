import JSZip from 'jszip';
import { getWin11DesktopFiles } from '../desktop/win11Files';
import { getGradleAndResourceFiles, type AndroidProjectFile } from './gradleFiles';
import { getJavaCoreFiles } from './javaCoreFiles';
import { getJavaToolFiles } from './javaToolFiles';
import { getJavaUiFiles } from './javaUiFiles';

export function getAllAndroidProjectFiles(): AndroidProjectFile[] {
  return [
    ...getGradleAndResourceFiles(),
    ...getJavaCoreFiles(),
    ...getJavaToolFiles(),
    ...getJavaUiFiles(),
  ];
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function downloadCodeOnTheGoZip(): Promise<{ filename: string; fileCount: number }> {
  const zip = new JSZip();
  const rootFolder = zip.folder('CreatorStudioJava');
  const files = getAllAndroidProjectFiles();

  if (!rootFolder) {
    throw new Error('Failed to initialize ZIP archive folder.');
  }

  for (const file of files) {
    rootFolder.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename = 'CreatorStudioJava-CodeOnTheGo.zip';
  triggerBlobDownload(blob, filename);
  return { filename, fileCount: files.length };
}

export async function downloadWin11DesktopZip(): Promise<{ filename: string; fileCount: number }> {
  const zip = new JSZip();
  const rootFolder = zip.folder('CreatorStudioWin11');
  const files = getWin11DesktopFiles();

  if (!rootFolder) {
    throw new Error('Failed to initialize Windows 11 ZIP archive folder.');
  }

  for (const file of files) {
    const content =
      file.language === 'bat' ? file.content.replace(/\r?\n/g, '\r\n') : file.content;
    rootFolder.file(file.path, content);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename = 'CreatorStudioDesktop-Win11-x64.zip';
  triggerBlobDownload(blob, filename);
  return { filename, fileCount: files.length };
}
