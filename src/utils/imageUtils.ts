// 图片压缩和处理工具

const MAX_FILE_SIZE = 1024 * 1024; // 1MB
const MAX_RESOLUTION = 1080;
const QUALITY = 0.8;

/**
 * 压缩图片到指定大小以下
 */
export async function compressImage(file: File): Promise<File> {
  // 如果文件已经小于 1MB，直接返回
  if (file.size <= MAX_FILE_SIZE) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        try {
          const compressed = await compressImageElement(img, file.name);
          resolve(compressed);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function compressImageElement(img: HTMLImageElement, fileName: string): Promise<File> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建 Canvas 上下文');

  // 计算缩放比例
  let width = img.width;
  let height = img.height;
  
  if (width > MAX_RESOLUTION || height > MAX_RESOLUTION) {
    if (width > height) {
      height = (height / width) * MAX_RESOLUTION;
      width = MAX_RESOLUTION;
    } else {
      width = (width / height) * MAX_RESOLUTION;
      height = MAX_RESOLUTION;
    }
  }

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);

  // 尝试不同的质量级别，直到文件大小小于 1MB
  let quality = QUALITY;
  let blob: Blob | null = null;

  while (quality > 0.1) {
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/webp', quality);
    });

    if (blob && blob.size <= MAX_FILE_SIZE) {
      break;
    }

    quality -= 0.1;
  }

  if (!blob) {
    throw new Error('图片压缩失败');
  }

  // 转换为 File 对象
  const newFileName = fileName.replace(/\.[^.]+$/, '.webp');
  return new File([blob], newFileName, { type: 'image/webp' });
}

/**
 * 裁剪图片为 1:1 比例
 */
export async function cropImageToSquare(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const cropped = cropImageElement(img, file.name);
          resolve(cropped);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function cropImageElement(img: HTMLImageElement, fileName: string): File {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建 Canvas 上下文');

  // 计算裁剪区域（中心正方形）
  const size = Math.min(img.width, img.height);
  const x = (img.width - size) / 2;
  const y = (img.height - size) / 2;

  canvas.width = 256;
  canvas.height = 256;
  ctx.drawImage(img, x, y, size, size, 0, 0, 256, 256);

  // 转换为 Blob
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const blob = dataURLtoBlob(dataUrl);
  
  const newFileName = fileName.replace(/\.[^.]+$/, '.jpg');
  return new File([blob], newFileName, { type: 'image/jpeg' });
}

/**
 * 验证文件名（只允许英文字母和数字）
 */
export function sanitizeFileName(fileName: string): string {
  const ext = fileName.split('.').pop();
  const nameWithoutExt = fileName.replace(/\.[^.]+$/, '');
  const sanitized = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
  return `${sanitized}.${ext}`;
}

/**
 * 验证文件类型
 */
export function validateImageFile(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
  return validTypes.includes(file.type);
}

/**
 * 将 Data URL 转换为 Blob
 */
function dataURLtoBlob(dataUrl: string): Blob {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * 读取文件为 Base64
 */
export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / k ** i).toFixed(2)} ${sizes[i]}`;
}
