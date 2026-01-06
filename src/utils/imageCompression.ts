/**
 * 图片压缩工具
 * 自动将图片压缩到指定大小以下
 */

interface CompressOptions {
  maxSizeMB: number;
  maxWidthOrHeight: number;
  useWebWorker?: boolean;
  quality?: number;
}

export async function compressImage(
  file: File,
  options: CompressOptions
): Promise<File> {
  const { maxSizeMB, maxWidthOrHeight, quality = 0.8 } = options;

  // 如果文件已经小于目标大小，直接返回
  if (file.size <= maxSizeMB * 1024 * 1024) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        // 计算缩放比例
        if (width > height) {
          if (width > maxWidthOrHeight) {
            height = (height * maxWidthOrHeight) / width;
            width = maxWidthOrHeight;
          }
        } else {
          if (height > maxWidthOrHeight) {
            width = (width * maxWidthOrHeight) / height;
            height = maxWidthOrHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法获取 canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // 尝试不同的质量级别直到文件大小满足要求
        let currentQuality = quality;
        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('压缩失败'));
                return;
              }

              // 检查文件大小
              if (blob.size <= maxSizeMB * 1024 * 1024 || currentQuality <= 0.1) {
                // 转换为 File 对象
                const compressedFile = new File(
                  [blob],
                  file.name.replace(/\.[^.]+$/, '.webp'),
                  { type: 'image/webp' }
                );
                resolve(compressedFile);
              } else {
                // 降低质量继续压缩
                currentQuality -= 0.1;
                tryCompress();
              }
            },
            'image/webp',
            currentQuality
          );
        };

        tryCompress();
      };
      img.onerror = () => {
        reject(new Error('图片加载失败'));
      };
    };
    reader.onerror = () => {
      reject(new Error('文件读取失败'));
    };
  });
}

/**
 * 验证文件名是否符合规范（只包含英文字母和数字）
 */
export function sanitizeFileName(fileName: string): string {
  const ext = fileName.split('.').pop();
  const nameWithoutExt = fileName.replace(/\.[^.]+$/, '');
  const sanitized = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
  return `${sanitized}.${ext}`;
}
