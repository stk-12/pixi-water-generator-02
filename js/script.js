
/**
 * スライダーモジュール用のメインスクリプト
 * WaterEffectSliderWithGUIを初期化して利用
 */
import WaterEffectSliderWithGUI from './modules/WaterEffectSliderWithGUI.js';

// DOMの読み込み完了後に初期化
document.addEventListener('DOMContentLoaded', () => {
  // コンテナセレクタ
  const selector = '.js-canvas';
  const container = document.querySelector(selector);
  
  if (!container) return;

  // 初期画像の設定
  const initialImages = [
    './images/forest.jpg',
    './images/forest_02.jpg',
    './images/forest_03.jpg',
    // './images/forest_04.jpg'
  ];

  // スライダーのインスタンス化
  const waterSlider = new WaterEffectSliderWithGUI(selector, {
    texturePath: './images/texture.png',
    images: initialImages,
    sliderOptions: {
      autoplay: true,
      interval: 5000,
      loop: true
    }
  });
  
  // グローバル変数にエクスポート
  window.waterSlider = waterSlider;
});
