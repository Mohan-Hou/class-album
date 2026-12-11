# 根据 photos/ 目录自动生成 photos.json（每次更新照片后运行一次）
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(ROOT, 'photos')
EXT = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}

albums = []
if os.path.isdir(PHOTOS):
    for folder in sorted(os.listdir(PHOTOS)):
        path = os.path.join(PHOTOS, folder)
        if not os.path.isdir(path):
            continue
        files = sorted(f for f in os.listdir(path)
                       if os.path.splitext(f)[1].lower() in EXT)
        if not files:
            continue
        name = re.sub(r'^\d{4}-\d{2}-\d{2}_', '', folder)
        albums.append({
            'name': name,
            'photos': ['photos/' + folder + '/' + f for f in files],
        })

with open(os.path.join(ROOT, 'photos.json'), 'w', encoding='utf-8') as f:
    json.dump({'albums': albums}, f, ensure_ascii=False, indent=2)
    f.write('\n')

print('albums:', len(albums), 'photos:', sum(len(a['photos']) for a in albums))
