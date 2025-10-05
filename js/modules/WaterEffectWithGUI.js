/**
 * Water Effect With GUI Class
 * GUIを含む水エフェクトクラス
 */
import WaterEffectCore from './WaterEffectCore.js';

export default class WaterEffectWithGUI extends WaterEffectCore {
  /**
   * @param {string|Element} container - コンテナセレクタまたは要素
   * @param {Object} options - 設定オプション
   */
  constructor(container, options = {}) {
    super(container, options);
    
    // GUI関連のプロパティ
    this.gui = null;
    this.params = null;
    this.fileInput = null;
    
    this._initFileInput();
    this._initGUI();
    this._initKeyboardEvents();
  }
  
  /**
   * ファイル入力要素の初期化
   * @private
   */
  _initFileInput() {
    // 既存の要素があれば使用
    this.fileInput = document.getElementById('image-upload');
    
    // なければ作成
    if (!this.fileInput) {
      this.fileInput = document.createElement('input');
      this.fileInput.type = 'file';
      this.fileInput.id = 'image-upload';
      this.fileInput.accept = 'image/*';
      this.fileInput.style.display = 'none';
      document.body.appendChild(this.fileInput);
    }
    
    // イベントリスナーを設定
    this.fileInput.addEventListener('change', this._handleImageUpload.bind(this));
  }
  
  /**
   * 画像アップロードハンドラー
   * @param {Event} event - イベントオブジェクト
   * @private
   */
  _handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    this.loadImageFromFile(file).then(() => {
      this.runEffect();
    });
  }
  
  /**
   * GUIの初期化
   * @private
   */
  _initGUI() {
    // GUIパラメータ
    this.params = {
      displacementStartX: this.options.displacementStartX,
      displacementStartY: this.options.displacementStartY,
      displacementEndX: this.options.displacementEndX,
      displacementEndY: this.options.displacementEndY,
      alpha: this.options.alpha,
      duration: this.options.duration,
      noiseSpeedX: this.options.noiseSpeedX,
      noiseSpeedY: this.options.noiseSpeedY,
      spriteScaleX: this.options.spriteScaleX,
      spriteScaleY: this.options.spriteScaleY,
      uploadImage: () => this._triggerImageUpload(),
      playTimeline: () => this.runEffect(this.params)
    };
    
    // dat.GUI
    this.gui = new dat.GUI();
    
    // 画像フォルダ
    const imageFolder = this.gui.addFolder('画像設定');
    const uploadController = imageFolder.add(this.params, 'uploadImage').name('画像をアップロードする');
    setTimeout(() => {
      if (uploadController.__li) {
        uploadController.__li.classList.add('upload-image');
      }
    }, 100);
    imageFolder.open();
    
    // エフェクトフォルダ
    const effectsFolder = this.gui.addFolder('エフェクト設定');
    effectsFolder.add(this.params, 'displacementStartX', 0, 300).name('歪み X軸').onChange(this._updateOptions.bind(this));
    effectsFolder.add(this.params, 'displacementStartY', 0, 300).name('歪み Y軸').onChange(this._updateOptions.bind(this));
    effectsFolder.add(this.params, 'spriteScaleX', 0.1, 5).step(0.1).name('ノイズサイズ X軸').onChange(val => {
      this.displacementSprite.scale.x = val;
      this._updateOptions();
    });
    effectsFolder.add(this.params, 'spriteScaleY', 0.1, 5).step(0.1).name('ノイズサイズ Y軸').onChange(val => {
      this.displacementSprite.scale.y = val;
      this._updateOptions();
    });
    effectsFolder.add(this.params, 'alpha', 0, 1).step(0.01).name('最終透明度').onChange(this._updateOptions.bind(this));
    effectsFolder.add(this.params, 'duration', 0.1, 6).step(0.1).name('アニメーション時間').onChange(this._updateOptions.bind(this));
    effectsFolder.add(this.params, 'noiseSpeedX', 0, 8).step(0.01).name('ゆらぎ速度 X軸').onChange(this._updateOptions.bind(this));
    effectsFolder.add(this.params, 'noiseSpeedY', 0, 8).step(0.01).name('ゆらぎ速度 Y軸').onChange(this._updateOptions.bind(this));
    effectsFolder.open();
    
    // メインコントロール
    const playButton = this.gui.add(this.params, 'playTimeline').name('▶ 再生する ※Enterキーでも再生可');
    setTimeout(() => {
      if (playButton.__li) {
        playButton.__li.classList.add('play-button-container');
      }
    }, 100);
    
    this._customizeDatGui();
  }
  
  /**
   * dat.GUIのカスタマイズ
   * @private
   */
  _customizeDatGui() {
    setTimeout(() => {
      const guiContainer = document.querySelector('.dg.ac');
      if (guiContainer) {
        guiContainer.classList.add('custom-dat-gui');
        
        const functionControllers = document.querySelectorAll('.dg .function .property-name');
        functionControllers.forEach(element => {
          element.classList.add('gui-button');
        });
      }
    }, 100);
  }
  
  /**
   * ファイルアップロードを開始
   * @private
   */
  _triggerImageUpload() {
    this.fileInput.click();
  }
  
  /**
   * オプション更新
   * @private
   */
  _updateOptions() {
    this.setOptions(this.params);
  }
  
  /**
   * GUI表示・非表示の切り替え
   * @param {boolean} visible - 表示状態
   */
  toggleGuiVisibility(visible) {
    const guiElement = document.querySelector('.dg.ac');
    
    if (guiElement) {
      if (visible === undefined) {
        guiElement.style.display = (guiElement.style.display === 'none') ? '' : 'none';
      } else {
        guiElement.style.display = visible ? '' : 'none';
      }
    }
  }
  
  /**
   * キーボードイベント初期化
   * @private
   */
  _initKeyboardEvents() {
    document.addEventListener('keydown', (event) => {
      // Enterキー
      if (event.key === 'Enter' || event.keyCode === 13) {
        this.runEffect(this.params);
      }
      
      // スペースキー
      if ((event.key === ' ' || event.keyCode === 32) && event.target === document.body) {
        event.preventDefault(); // デフォルトのスクロール動作を防止
        this.toggleGuiVisibility();
      }
    });
  }
  
  /**
   * リソース解放（オーバーライド）
   */
  destroy() {
    super.destroy();
    
    // GUI破棄
    if (this.gui) {
      this.gui.destroy();
    }
    
    // イベントリスナー削除
    document.removeEventListener('keydown', this._initKeyboardEvents);
    
    // ファイル入力要素の削除
    if (this.fileInput && this.fileInput.parentNode) {
      this.fileInput.removeEventListener('change', this._handleImageUpload);
      this.fileInput.parentNode.removeChild(this.fileInput);
    }
  }
}