import { Asset } from "expo-asset";
import { cacheDirectory, downloadAsync } from "expo-file-system";
import { useEffect, useState } from "react";

/**
 * 로컬 자산(GLB 등)을 앱의 캐시 디렉토리로 복사하여
 * 네이티브 라이브러리가 접근 가능한 file:// URI를 반환합니다.
 */
export const useModelAsset = (assetModule: number) => {
  const [localUri, setLocalUri] = useState<string | null>(null);

  useEffect(() => {
    const loadAsset = async () => {
      try {
        const asset = Asset.fromModule(assetModule);
        await asset.downloadAsync(); // 자산 다운로드/준비

        // 이미 로컬 파일이고 존재하는지 확인
        if (asset.localUri) {
          setLocalUri(asset.localUri);
          return;
        }

        // 만약 localUri가 없다면(웹 등), 강제로 로컬 파일 시스템으로 복사 시도
        // (대부분 downloadAsync() 후에는 localUri가 생깁니다)
        if (asset.uri) {
          // 파일명 추출
          const uriParts = asset.uri.split("/");
          const fileName = uriParts[uriParts.length - 1] || "model.glb";
          const fileUri = `${cacheDirectory}${fileName}`;

          // 파일 다운로드
          await downloadAsync(asset.uri, fileUri);
          setLocalUri(fileUri);
        }
      } catch (error) {
        console.error("Failed to load model asset:", error);
      }
    };

    loadAsset();
  }, [assetModule]);

  return localUri;
};
