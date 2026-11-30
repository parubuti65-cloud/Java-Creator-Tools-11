import JSZip from 'jszip';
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
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return { filename, fileCount: files.length };
}
