# 🐱 小雫浏览器 — GitHub Actions 辅助脚本
# 用于解决 runner 环境下的各种兼容性问题

# mock_sharp.py — 创建假的 sharp 模块让 surfer import 不报错
# 用法: python .github/scripts/mock_sharp.py

import os
import sys

SHARP_MOCK = '''
// Mock sharp module — 让小雫浏览器编译流程跳过 sharp 的 native 依赖
// 因为我们已经手动备好了所有品牌图，不需要 sharp 处理图片

module.exports = function() {
  return {
    resize: () => Promise.resolve({ toFile: () => Promise.resolve() }),
    metadata: () => Promise.resolve({ width: 0, height: 0 }),
    png: () => Promise.resolve(),
    jpeg: () => Promise.resolve(),
    toBuffer: () => Promise.resolve(Buffer.from([])),
    clone: () => module.exports()
  };
};

module.exports.cache = () => {};
module.exports.concurrency = () => {};
module.exports.counters = () => {};
module.exports.simd = () => {};
module.exports.blockOpting = () => {};
'''

def main():
    # 找到 sharp 的安装路径
    sharp_dir = None
    for root, dirs, files in os.walk('node_modules'):
        if root.endswith('sharp') and 'lib' in dirs:
            sharp_dir = os.path.join(root, 'lib')
            break
    
    if not sharp_dir:
        print("❌ 找不到 sharp 模块")
        sys.exit(1)
    
    print(f"📍 sharp 路径: {sharp_dir}")
    
    # 备份原文件
    sharp_js = os.path.join(sharp_dir, 'sharp.js')
    if os.path.exists(sharp_js):
        os.rename(sharp_js, sharp_js + '.bak')
        print("  ✓ 备份原 sharp.js")
    
    # 写入 mock
    with open(sharp_js, 'w') as f:
        f.write(SHARP_MOCK)
    print("  ✓ 写入 mock sharp.js")
    print("✅ sharp mock 完成 — surfer import 将跳过图片处理")

if __name__ == "__main__":
    main()
