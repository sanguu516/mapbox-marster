// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// 기존 설정에서 자산 확장자 목록을 가져옴
const { assetExts } = config.resolver;

// 'glb', 'gltf'를 자산 확장자에 추가
config.resolver.assetExts = [...assetExts, "glb", "gltf"];

module.exports = config;
