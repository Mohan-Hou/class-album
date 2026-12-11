# 根据 photos/ 目录自动生成 photos.json（本地更新或 GitHub Actions 自动更新）
import json
import os
import re
from urllib.parse import quote

ROOT = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(ROOT, 'photos')
EXT = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}


def img_files(path):
    return sorted(f for f in os.listdir(path)
                  if os.path.splitext(f)[1].lower() in EXT)


albums = []
if os.path.isdir(PHOTOS):
    # 每个子文件夹 = 一个相册，文件夹名带 YYYY-MM-DD_ 前缀时显示名自动去掉
    for folder in sorted(os.listdir(PHOTOS)):
        path = os.path.join(PHOTOS, folder)
        if not os.path.isdir(path):
            continue
        files = img_files(path)
        if not files:
            continue
        name = re.sub(r'^\d{4}-\d{2}-\d{2}_', '', folder)
        albums.append({
            'name': name,
            'photos': ['photos/' + quote(folder) + '/' + quote(f) for f in files],
        })
    # 直接丢在 photos/ 根目录的散图归入「未分类」
    loose = img_files(PHOTOS)
    if loose:
        albums.append({
            'name': '未分类',
            'photos': ['photos/' + quote(f) for f in loose],
        })

with open(os.path.join(ROOT, 'photos.json'), 'w', encoding='utf-8') as f:
    json.dump({'albums': albums}, f, ensure_ascii=False, indent=2)
    f.write('\n')

print('albums:', len(albums), 'photos:', sum(len(a['photos']) for a in albums))
