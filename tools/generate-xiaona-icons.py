# 🐱 小雫浏览器 — Logo 图标生成脚本
# 从 D:\学习资料\猫羽雫\071.jpg 生成所有必需的图标尺寸
# 需要: Python 3 + Pillow (pip install Pillow)

import sys
import os
from PIL import Image

SOURCE_IMAGE = r"D:\学习资料\猫羽雫\071.jpg"
OUTPUT_DIR = r"C:\Users\猫羽雫\Downloads\desktop-1.21.6b\configs\branding\release"

# 需要生成的 PNG 图标尺寸
PNG_SIZES = [16, 22, 24, 32, 48, 64, 128, 256, 512, 1024]

# ICO 格式需要的尺寸
ICO_SIZES = [16, 24, 32, 48, 64, 128, 256]

# BMP 水印尺寸
BMP_SIZE = (176, 100)

def generate_png_icons(img):
    """生成各尺寸的 PNG logo"""
    print("📸 生成 PNG 图标...")
    for size in PNG_SIZES:
        resized = img.resize((size, size), Image.LANCZOS)
        output_path = os.path.join(OUTPUT_DIR, f"logo{size}.png")
        resized.save(output_path, "PNG")
        print(f"  ✅ logo{size}.png ({size}x{size})")
    
    # logo.png (默认 1x = 64px)
    resized = img.resize((64, 64), Image.LANCZOS)
    resized.save(os.path.join(OUTPUT_DIR, "logo.png"), "PNG")
    print(f"  ✅ logo.png (64x64)")
    
    # logo-mac.png (同样 64px，用于 macOS)
    resized = img.resize((64, 64), Image.LANCZOS)
    resized.save(os.path.join(OUTPUT_DIR, "logo-mac.png"), "PNG")
    print(f"  ✅ logo-mac.png (64x64)")

def generate_ico_icons(img):
    """生成 ICO 图标"""
    print("🔵 生成 ICO 图标...")
    
    # firefox.ico - 多尺寸 ICO
    ico_images = []
    for size in ICO_SIZES:
        resized = img.resize((size, size), Image.LANCZOS)
        if resized.mode != 'RGBA':
            resized = resized.convert('RGBA')
        ico_images.append(resized)
    
    firefox_ico_path = os.path.join(OUTPUT_DIR, "firefox.ico")
    ico_images[0].save(
        firefox_ico_path,
        format="ICO",
        sizes=[(s, s) for s in ICO_SIZES],
        append_images=ico_images[1:]
    )
    print(f"  ✅ firefox.ico ({ICO_SIZES})")
    
    # firefox64.ico - 64px 专用
    ico64 = img.resize((64, 64), Image.LANCZOS).convert('RGBA')
    ico64.save(os.path.join(OUTPUT_DIR, "firefox64.ico"), format="ICO", sizes=[(64, 64)])
    print(f"  ✅ firefox64.ico (64x64)")
    
    # pbmode.ico - 无痕模式图标
    pbmode = img.resize((64, 64), Image.LANCZOS).convert('RGBA')
    pbmode.save(os.path.join(OUTPUT_DIR, "pbmode.ico"), format="ICO", sizes=[(64, 64)])
    print(f"  ✅ pbmode.ico (64x64)")
    
    # document.ico
    doc = img.resize((64, 64), Image.LANCZOS).convert('RGBA')
    doc.save(os.path.join(OUTPUT_DIR, "document.ico"), format="ICO", sizes=[(64, 64)])
    print(f"  ✅ document.ico (64x64)")
    
    # document_pdf.ico
    doc_pdf = img.resize((64, 64), Image.LANCZOS).convert('RGBA')
    doc_pdf.save(os.path.join(OUTPUT_DIR, "document_pdf.ico"), format="ICO", sizes=[(64, 64)])
    print(f"  ✅ document_pdf.ico (64x64)")

def generate_bmp_watermark(img):
    """生成安装向导水印 BMP"""
    print("🖼️ 生成BMP水印...")
    bmp = img.resize(BMP_SIZE, Image.LANCZOS).convert('RGB')
    bmp.save(os.path.join(OUTPUT_DIR, "wizWatermark.bmp"), "BMP")
    print(f"  ✅ wizWatermark.bmp ({BMP_SIZE[0]}x{BMP_SIZE[1]})")

def generate_visual_elements(img):
    """生成 Windows 任务栏磁贴图"""
    print("🪟 生成 VisualElements...")
    ve70 = img.resize((70, 70), Image.LANCZOS).convert('RGBA')
    ve70.save(os.path.join(OUTPUT_DIR, "VisualElements_70.png"), "PNG")
    print(f"  ✅ VisualElements_70.png (70x70)")
    
    ve150 = img.resize((150, 150), Image.LANCZOS).convert('RGBA')
    ve150.save(os.path.join(OUTPUT_DIR, "VisualElements_150.png"), "PNG")
    print(f"  ✅ VisualElements_150.png (150x150)")

def generate_private_browsing(img):
    """生成无痕模式图标"""
    print("🕶️ 生成无痕模式图标...")
    pb70 = img.resize((70, 70), Image.LANCZOS).convert('RGBA')
    pb70.save(os.path.join(OUTPUT_DIR, "PrivateBrowsing_70.png"), "PNG")
    print(f"  ✅ PrivateBrowsing_70.png (70x70)")
    
    pb150 = img.resize((150, 150), Image.LANCZOS).convert('RGBA')
    pb150.save(os.path.join(OUTPUT_DIR, "PrivateBrowsing_150.png"), "PNG")
    print(f"  ✅ PrivateBrowsing_150.png (150x150)")

def generate_about_logos(img):
    """生成 about 页面 logo"""
    print("ℹ️ 生成 About 页面 Logo...")
    content_dir = os.path.join(OUTPUT_DIR, "content")
    os.makedirs(content_dir, exist_ok=True)
    
    # about-logo.png (512px)
    logo = img.resize((512, 512), Image.LANCZOS).convert('RGBA')
    logo.save(os.path.join(content_dir, "about-logo.png"), "PNG")
    print(f"  ✅ content/about-logo.png (512x512)")
    
    # about-logo@2x.png (1024px)
    logo2x = img.resize((1024, 1024), Image.LANCZOS).convert('RGBA')
    logo2x.save(os.path.join(content_dir, "about-logo@2x.png"), "PNG")
    print(f"  ✅ content/about-logo@2x.png (1024x1024)")
    
    # about-logo-private.png (512px)
    logo_private = img.resize((512, 512), Image.LANCZOS).convert('RGBA')
    logo_private.save(os.path.join(content_dir, "about-logo-private.png"), "PNG")
    print(f"  ✅ content/about-logo-private.png (512x512)")
    
    # about-logo-private@2x.png (1024px)
    logo_private2x = img.resize((1024, 1024), Image.LANCZOS).convert('RGBA')
    logo_private2x.save(os.path.join(content_dir, "about-logo-private@2x.png"), "PNG")
    print(f"  ✅ content/about-logo-private@2x.png (1024x1024)")

def generate_svg_logo(img):
    """生成简易 SVG 占位文件（需要后续手动优化）"""
    print("📐 生成 SVG 占位文件...")
    content_dir = os.path.join(OUTPUT_DIR, "content")
    os.makedirs(content_dir, exist_ok=True)
    
    # 将图片嵌入为 base64 SVG
    import base64
    import io
    
    small = img.resize((64, 64), Image.LANCZOS).convert('RGBA')
    buf = io.BytesIO()
    small.save(buf, format='PNG')
    b64 = base64.b64encode(buf.getvalue()).decode()
    
    svg_content = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="512" height="512" viewBox="0 0 512 512">
  <image width="512" height="512"
         xlink:href="data:image/png;base64,{b64}"/>
</svg>'''
    
    # SVG 文件 - 直接用 PNG 的 data URI 嵌入
    # 注意: 这只是占位方案，SVG 应该用矢量路径
    with open(os.path.join(content_dir, "about-logo.svg"), "w", encoding="utf-8") as f:
        f.write(f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <image width="512" height="512" href="about-logo.png"/>
</svg>''')
    print(f"  ✅ content/about-logo.svg (引用PNG)")
    
    with open(os.path.join(content_dir, "about-logo-private.svg"), "w", encoding="utf-8") as f:
        f.write(f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <image width="512" height="512" href="about-logo-private.png"/>
</svg>''')
    print(f"  ✅ content/about-logo-private.svg (引用PNG)")
    
    # Wordmark SVG - 蓝色系文字 Logo
    with open(os.path.join(content_dir, "firefox-wordmark.svg"), "w", encoding="utf-8") as f:
        f.write('''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60" viewBox="0 0 300 60">
  <text x="10" y="45" font-family="'Segoe UI', sans-serif" font-size="40" font-weight="bold" fill="#4A90D9">小雫浏览器</text>
</svg>''')
    print(f"  ✅ content/firefox-wordmark.svg (小雫浏览器)")
    
    with open(os.path.join(content_dir, "about-wordmark.svg"), "w", encoding="utf-8") as f:
        f.write('''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60" viewBox="0 0 300 60">
  <text x="10" y="45" font-family="'Segoe UI', sans-serif" font-size="40" font-weight="bold" fill="#4A90D9">小雫浏览器</text>
</svg>''')
    print(f"  ✅ content/about-wordmark.svg (小雫浏览器)")
    
    # macOS Installer SVG
    installer_svg_path = os.path.join(OUTPUT_DIR, "MacOSInstaller.svg")
    with open(installer_svg_path, "w", encoding="utf-8") as f:
        f.write(f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="128" fill="#1A2332"/>
  <image width="400" height="400" x="56" y="56"
         xlink:href="data:image/png;base64,{b64}"/>
</svg>''')
    print(f"  ✅ MacOSInstaller.svg")

def main():
    if not os.path.exists(SOURCE_IMAGE):
        print(f"❌ 源图片不存在: {SOURCE_IMAGE}")
        sys.exit(1)
    
    print(f"🐱 小雫浏览器 — 图标生成器")
    print(f"📁 源图片: {SOURCE_IMAGE}")
    print(f"📁 输出目录: {OUTPUT_DIR}")
    print()
    
    # 加载源图片
    img = Image.open(SOURCE_IMAGE)
    if img.mode == 'RGBA':
        img = img.convert('RGB')
    
    print(f"🖼️ 源图片尺寸: {img.size}")
    print()
    
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    generate_png_icons(img)
    print()
    generate_ico_icons(img)
    print()
    generate_bmp_watermark(img)
    print()
    generate_visual_elements(img)
    print()
    generate_private_browsing(img)
    print()
    generate_about_logos(img)
    print()
    generate_svg_logo(img)
    print()
    
    print("🎉 全部图标生成完毕喵~！")
    print(f"📁 请检查输出目录: {OUTPUT_DIR}")

if __name__ == "__main__":
    main()
